import * as THREE from './three.module.r160.js';
import { GLTFLoader } from './loaders/GLTFLoader.r160.js';
/* أصل الأشياء — ملكية الموديلات والصور (للمراجعة القانونية، مش ظاهرة على الصفحة):
 *   المرحلة ١ (أبو الهول): موديل 3D "The Great Sphinx of Giza - Egypt"
 *     https://sketchfab.com/3d-models/the-great-sphinx-of-giza-egypt-f169dbe7974648babe327179091e0ee3
 *     by Chenzoss (https://sketchfab.com/Chenzoss) — رخصة CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)
 *     المصدر: Sketchfab. اتضغطت تكستشراته (2048 → 1024/512 JPEG) بس، والجيو نفسه زى ما هو.
 *   المرحلة ٢ (صخر الحجر الجيرى): Poly Haven "boulder_01" — CC0 (ملك عام) https://polyhaven.com/a/boulder_01
 *   تفاصيل الموديلين فى NOTICE-3D.md فى جذر المشروع.
 */
/* =========================================================
   أصل الأشياء — من الشئ اللى بنشوفه لحد الذرات
   المراحل ٣ و٤ و٥ 3D بـ Three.js، والمرحلتين ١ و٢ صور حقيقية ببارالاكس — وكلها بتتحرك حركة بطيئة ناحية الشمال
   ========================================================= */
(function () {
  'use strict';

  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  var C = { ca: 0xC3C9D1, c: 0x3B3C46, o: 0xE2453F };

  var SPHINX_STAGES = [
    {
      name: 'أبو الهول',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'أبو الهول اللى واقف فى الجيزة، منحوت من كتلة حجر واحدة من آلاف السنين. أى حاجة بنشوفها — التمثال ده، الكوباية اللى فى إيدك، حتى الهوا — متكوّنة من حاجات أصغر منها بكتير. تعال ننزل مع بعض درجة درجة لحد أصغر حاجة فيها.',
      badge: '', formula: '', legend: [], build: 'sphinxModel', amp: 0, period: 46, spin: 0.45
    },
    {
      name: 'صخر الحجر الجيرى',
      kicker: 'المرحلة ٢ · المادة الخام',
      text: 'التمثال محفور من <b>صخر الحجر الجيرى</b>. الصخر ده هو المادة الخام اللى بنى منها النحات التمثال، ولو كسّرت منه حتة هتلاقيها صخر عادى — بس مكوّن من حاجة أساسية واحدة.',
      badge: '', formula: '', legend: [], build: 'rockModel', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'مادة كربونات الكالسيوم',
      kicker: 'المرحلة ٣ · المادة',
      text: 'الحجر الجيرى معظمه <b>كربونات الكالسيوم</b> — مادة بيضا زى البودرة الناعمة. دى المادة نفسها اللى الصخر متكوّن منها، ولسه مشفناش هى نفسها متكوّنة من إيه.',
      badge: 'CaCO₃', formula: '', legend: [], build: 'powder', amp: 0, period: 30, spin: 0.45
    },
    {
      name: 'جزيئات كربونات الكالسيوم',
      kicker: 'المرحلة ٤ · الجزيئات',
      text: 'المادة دى مش كتلة واحدة، هى ملايين <b>جزيئات</b> صغيرة جنب بعض. كل جزيء من كربونات الكالسيوم فيه <b>كالسيوم</b> و<b>كربون</b> و<b>٣ أكسجين</b>، وصيغته <b>CaCO₃</b>.',
      badge: 'CaCO₃', formula: '', legend: [['#C3C9D1', 'Ca كالسيوم'], ['#3B3C46', 'C كربون'], ['#E2453F', 'O أكسجين ×٣']],
      build: 'molecules', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'الجزيء نفسه بيتكوّن من <b>ذرات</b>: ذرة كالسيوم (Ca) + ذرة كربون (C) + ٣ ذرات أكسجين (O). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'Ca · C · 3O', formula: '', legend: [['#C3C9D1', 'Ca كالسيوم'], ['#3B3C46', 'C كربون'], ['#E2453F', 'O أكسجين ×٣']],
      build: 'atoms', amp: 0, period: 30, spin: 0.45
    }
  ];


  /* =========================================================
     قايمة الأشياء — كل شئ له ٥ مراحل، بنفس بنية رحلة أبو الهول
     ========================================================= */
  var GLASS_STAGES = [
    {
      name: 'كوباية زجاج',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'الكوباية اللى بتشرب منها كل يوم، شفافة وبتلمع والضوء بيعدّى منها. زى التمثال بالظبط — تعال ننزل مع بعض درجة درجة لحد أصغر حاجة فيها.',
      badge: '', formula: '', legend: [], build: 'glassModel', amp: 0, period: 40, spin: 0.45
    },
    {
      name: 'الزجاج',
      kicker: 'المرحلة ٢ · المادة',
      text: 'الكوباية مصنوعة من <b>الزجاج</b>. الزجاج مادة صلبة شفافة، بيتم تصنيعها من الرمل بعد ما ينصهر على حرارة عالية ويتبرد بسرعة — فبيبقى شفاف ومش بيدوّب فى الماية.',
      badge: '', formula: '', legend: [], build: 'glassShard', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'مادة السليكا',
      kicker: 'المرحلة ٣ · المادة الأساسية',
      text: 'المكوّن الأساسى فى الزجاج هو <b>السليكا</b> — نفس المادة اللى الرمل معظمه منها، بودرة بيضا ناعمة. دى المادة اللى الزجاج متكوّن منها.',
      badge: 'SiO₂', formula: '', legend: [], build: 'silicaPowder', amp: 0, period: 30, spin: 0.45
    },
    {
      name: 'جزيئات السليكا',
      kicker: 'المرحلة ٤ · الجزيئات',
      text: 'السليكا مش كتلة واحدة، هى ملايين <b>جزيئات</b> صغيرة. كل جزيء فيه <b>سليكون</b> و<b>ذرتين أكسجين</b>، وصيغته <b>SiO₂</b>.',
      badge: 'SiO₂', formula: '', legend: [['#9AA7B8', 'Si سليكون'], ['#E2453F', 'O أكسجين ×٢']],
      build: 'silicaMolecules', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'الجزيء نفسه بيتكوّن من <b>ذرات</b>: ذرة سليكون (Si) + ذرتين أكسجين (O). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'Si · 2O', formula: '', legend: [['#9AA7B8', 'Si سليكون'], ['#E2453F', 'O أكسجين ×٢']],
      build: 'silicaAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  /* 3D model credits (see NOTICE-3D.md):
     - sphinx: "The Great Sphinx of Giza - Egypt" by Chenzoss, CC-BY-4.0, sketchfab.com/Chenzoss
     - boulder_01: Poly Haven, CC0
     - glass_cup: "Glass cup" by 星澄 XC, CC-BY-4.0, sketchfab.com/xingcheng
     - salt_crystal (halite): "Halite crystals" by Virtual Museums of Małopolska, CC0-1.0, sketchfab.com/WirtualneMuzeaMalopolski
  */
  var SALT_STAGES = [
    {
      name: 'حبة ملح',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'حبة الملح الصغيرة اللى بتحطها فى الأكل. شكلها <b>بلورة مكعبة</b> صغيرة شفافة، وطعمها مالح. تعال ننزل منها درجة درجة لحد الذرات.',
      badge: '', formula: '', legend: [], build: 'saltGrain', amp: 0, period: 38, spin: 0.45
    },
    {
      name: 'بلورة الملح',
      kicker: 'المرحلة ٢ · البلورة',
      text: 'حبة الملح مش كورة — هى <b>بلورة مكعبة</b>. المكعب ده هو بصمة الملح، وبتشوفه بالعين لو بصّيت على حبيبة كبيرة من الملح.',
      badge: '', formula: '', legend: [], build: 'saltCrystal', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'كلوريد الصوديوم',
      kicker: 'المرحلة ٣ · المادة',
      text: 'المادة اللى الملح متكوّن منها اسمها <b>كلوريد الصوديوم</b>، وصيغتها <b>NaCl</b>: ذرة صوديوم (Na) وذرة كلور (Cl).',
      badge: 'NaCl', formula: '', legend: [], build: 'saltBlock', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'أيونات الصوديوم والكلور',
      kicker: 'المرحلة ٤ · الأيونات',
      text: 'جوه البلورة الذرات بتبقى <b>أيونات</b>: أيون صوديوم موجب <b>Na⁺</b> وأيون كلور سالب <b>Cl⁻</b>، مرتبين بالتبادل فى شبكة مكعبة.',
      badge: 'Na⁺ · Cl⁻', formula: '', legend: [['#8E7CF0', 'Na⁺ صوديوم'], ['#3AD7C6', 'Cl⁻ كلور']],
      build: 'saltIons', amp: 0, period: 30, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'الأيونات نفسها مكوّنة من <b>ذرات</b>: ذرة صوديوم (Na) وذرة كلور (Cl). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'Na · Cl', formula: '', legend: [['#8E7CF0', 'Na صوديوم'], ['#3AD7C6', 'Cl كلور']],
      build: 'saltAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  var PENCIL_STAGES = [
    {
      name: 'سن قلم رصاص',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'قلم الرصاص اللى بتكتب بيه كل يوم. طرفه بيسيب خط رمادى على الورق — تعال نشوف الخط ده جى من إيه، درجة درجة لحد الذرات.',
      badge: '', formula: '', legend: [], build: 'pencilModel', amp: 0, period: 38, spin: 0.45
    },
    {
      name: 'قلب السن',
      kicker: 'المرحلة ٢ · اللى جوه',
      text: 'الجزء اللى بيكتب مش رصاص خالص — ده <b>جرافيت</b>، لونه رمادى غامق وطرى، وبيتفتّت على الورق عشان كده بيسيب أثر.',
      badge: '', formula: '', legend: [], build: 'graphiteRod', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'الجرافيت',
      kicker: 'المرحلة ٣ · المادة',
      text: 'الجرافيت مادة صلبة رمادية، مكوّنة من طبقات رقيقة فوق بعض، وكل طبقة فيها ذرات كربون مرتبة فى شكل سداسى. الطبقات بتتزحلق على بعض فبيبقى طرى.',
      badge: '', formula: '', legend: [], build: 'graphiteSheets', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'الكربون',
      kicker: 'المرحلة ٤ · العنصر',
      text: 'الجرافيت كله <b>كربون</b> (C) — عنصر واحد بس. والألماس كمان كربون! نفس العنصر، لكن الذرات مرتبة بشكل مختلف، فطلع واحد طرى رمادى والتانى أصلب حاجة طبيعية.',
      badge: 'C', formula: '', legend: [['#5C6070', 'C كربون']], build: 'carbonSheet', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'كل ده متكوّن من <b>ذرات كربون</b> بس. والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'C', formula: '', legend: [['#5C6070', 'C كربون']], build: 'carbonAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  var NAIL_STAGES = [
    {
      name: 'مسمار صدأ',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'مسمار سايبه فى الهوا أو الماية فترة، لقيت عليه طبقة بُنية محببة. الطبقة دى اسمها <b>الصدأ</b>. تعال نشوف هى إيه، درجة درجة لحد الذرات.',
      badge: '', formula: '', legend: [], build: 'nailModel', amp: 0, period: 38, spin: 0.45
    },
    {
      name: 'الحديد',
      kicker: 'المرحلة ٢ · المعدن',
      text: 'المسمار نفسه معمول من <b>الحديد</b> — معدن لامع صلب رمادى. طول ما الحديد نضيف ومفيهوش حاجة، شكله لامع وملوش لون بُنى.',
      badge: 'Fe', formula: '', legend: [['#B8BFC9', 'Fe حديد']], build: 'ironBar', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'الصدأ',
      kicker: 'المرحلة ٣ · التغيير',
      text: 'لما الحديد يتعرض للهوا والرطوبة، بيعمل تفاعل كيميائى وطبقة بُنية محببة بتقشّر: دى <b>الصدأ</b> — مادة جديدة خالص غير الحديد.',
      badge: '', formula: '', legend: [], build: 'rustCrust', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'أكسيد الحديد',
      kicker: 'المرحلة ٤ · المادة الجديدة',
      text: 'اسم الصدأ الكيميائى <b>أكسيد الحديد</b>، وصيغته <b>Fe₂O₃</b>: ذرتين حديد (Fe) و٣ ذرات أكسجين (O) فى كل جزيء.',
      badge: 'Fe₂O₃', formula: '', legend: [['#B4703A', 'Fe حديد ×٢'], ['#E2453F', 'O أكسجين ×٣']],
      build: 'rustMolecules', amp: 0, period: 32, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'الجزيء نفسه متكوّن من <b>ذرات</b>: حديد (Fe) وأكسجين (O). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: '2Fe · 3O', formula: '', legend: [['#B4703A', 'Fe حديد'], ['#E2453F', 'O أكسجين']],
      build: 'rustAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  var LEMON_STAGES = [
    {
      name: 'لمونة',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'لمونة صفرا، لما تعضّها وشك بيتقلب وطعمها حامى. الطعم الحامى ده مش من حاجة سحرية — جواه <b>حمض</b>. تعال ننزل درجة درجة لحد الذرات.',
      badge: '', formula: '', legend: [], build: 'lemonModel', amp: 0, period: 38, spin: 0.45
    },
    {
      name: 'عصير اللمونة',
      kicker: 'المرحلة ٢ · اللى جوه',
      text: 'اللمونة مليانة عصير، والعصير ده فيه الماية وفيه المواد اللى بتدى الطعم الحامى. لو حلّلنا العصير هنلاقى أكتر حاجة فيه اسمها <b>حمض الستريك</b>.',
      badge: '', formula: '', legend: [], build: 'lemonJuice', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'حمض الستريك',
      kicker: 'المرحلة ٣ · المادة',
      text: 'حمض الستريك مادة صلبة بيضا، وصيغته <b>C₆H₈O₇</b>: ٦ ذرات كربون و٨ ذرات هيدروجين و٧ ذرات أكسجين. هو اللى بيدى اللمون طعمه الحامى.',
      badge: 'C₆H₈O₇', formula: '', legend: [['#3B3C46', 'C كربون'], ['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'citricMolecule', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'الجزيء',
      kicker: 'المرحلة ٤ · الجزيء',
      text: 'جزيء حمض الستريك متكوّن من ٢١ ذرة مربوطة على بعض: ٦ كربون + ٨ هيدروجين + ٧ أكسجين. الرسم ده بيوريك شكل الجزيء بكرات وروابط.',
      badge: 'C₆H₈O₇', formula: '', legend: [['#3B3C46', 'C كربون'], ['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'citricMolecule', amp: 0, period: 30, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'وكل ده فى الآخر <b>ذرات</b>: كربون (C) وهيدروجين (H) وأكسجين (O). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'C · H · O', formula: '', legend: [['#3B3C46', 'C كربون'], ['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'citricAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  var WATER_STAGES = [
    {
      name: 'زجاجة مياه',
      kicker: 'المرحلة ١ · الشكل اللى بنشوفه',
      text: 'دى زجاجة الماية اللى بنشرب منها كل يوم. جواها حاجة شفافة ملهاش لون ولا ريحة، ومع كده كل حاجة حوالينا تقريبًا فيها المادة دى. تعال ننزل جواها درجة درجة لحد الذرات.',
      badge: '', formula: '', legend: [], build: 'waterBottle', amp: 0, period: 38, spin: 0.45
    },
    {
      name: 'الماية',
      kicker: 'المرحلة ٢ · اللى جوه',
      text: 'اللى جوه الزجاجة <b>مية</b>. المية سايلة شفافة، ولو سخّناها بتبخّر، ولو برّدناها بتبقى تلج — ونفس المادة هى هى فى الحالات التلاتة، اللى بيتغير بس شكلها.',
      badge: '', formula: '', legend: [], build: 'waterBeaker', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'الماء',
      kicker: 'المرحلة ٣ · المادة',
      text: 'اسم المية الكيميائى هو <b>الماء</b>، وصيغته <b>H₂O</b>: ذرتين هيدروجين وذرة أكسجين واحدة. يعنى كل جزيء ماية متكوّن من ٣ ذرات بس.',
      badge: 'H₂O', formula: '', legend: [['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'waterMolecules', amp: 0, period: 34, spin: 0.45
    },
    {
      name: 'الجزيء',
      kicker: 'المرحلة ٤ · الجزيء',
      text: 'شكل جزيء الماء زى حرف V مقلوب: ذرة أكسجين فى النص، وذرتين هيدروجين على الجناب. الرسم ده بيوريك الجزيء بكرات وروابط.',
      badge: 'H₂O', formula: '', legend: [['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'waterMolecule', amp: 0, period: 30, spin: 0.45
    },
    {
      name: 'الذرات',
      kicker: 'المرحلة ٥ · الذرات',
      text: 'وكل ده فى الآخر <b>ذرات</b>: هيدروجين (H) وأكسجين (O). والذرة هى <b>وحدة بناء وتكوين جميع المواد</b> — زى ما الكتاب بيقول.',
      badge: 'H · O', formula: '', legend: [['#E8EDF5', 'H هيدروجين'], ['#E2453F', 'O أكسجين']],
      build: 'waterAtoms', amp: 0, period: 30, spin: 0.45
    }
  ];

  var OBJECTS = [
    { id: 'sphinx', name: 'أبو الهول', desc: 'من التمثال لحد الذرات · ٥ مراحل', art: 'sphinx', stages: SPHINX_STAGES,
      note: 'المحتوى العلمى مطابق لنشاط (١) فى درس «الذرة وحدة بناء المادة»: التمثال ← صخر الحجر الجيرى ← مادة كربونات الكالسيوم ← جزيئاتها ← الذرات.' },
    { id: 'glass', name: 'كوباية زجاج', desc: 'من الكوباية للسليكا والذرات · ٥ مراحل', art: 'glass', stages: GLASS_STAGES,
      note: 'نفس فكرة الدرس مطبقة على الكوباية: الكوباية ← مادة الزجاج ← السليكا (SiO₂) ← جزيئاتها ← ذرات السليكون والأكسجين.' },
    { id: 'salt', name: 'حبة ملح', desc: 'من حبة الملح لكلوريد الصوديوم والذرات · ٥ مراحل', art: 'salt', stages: SALT_STAGES,
      note: 'نفس فكرة الدرس مطبقة على حبة الملح: حبة الملح ← بلورة مكعبة ← كلوريد الصوديوم (NaCl) ← أيونات Na⁺ و Cl⁻ ← ذرات الصوديوم والكلور.' },
    { id: 'pencil', name: 'سن قلم رصاص', desc: 'من السن للجرافيت والكربون والذرات · ٥ مراحل', art: 'pencil', stages: PENCIL_STAGES,
      note: 'نفس فكرة الدرس مطبقة على سن القلم: سن القلم ← الجرافيت ← الكربون ← ذرات الكربون. والجرافيت والألماس الاتنين كربون.' },
    { id: 'nail', name: 'مسمار صدأ', desc: 'من المسمار لأكسيد الحديد والذرات · ٥ مراحل', art: 'nail', stages: NAIL_STAGES,
      note: 'نفس فكرة الدرس مطبقة على المسمار: مسمار صدأ ← حديد ← صدأ ← أكسيد الحديد (Fe₂O₃) ← ذرات حديد وأكسجين.' },
    { id: 'lemon', name: 'لمونة', desc: 'من اللمونة لحمض الستريك والذرات · ٥ مراحل', art: 'lemon', stages: LEMON_STAGES,
      note: 'نفس فكرة الدرس مطبقة على اللمونة: لمونة ← عصير ← حمض الستريك (C₆H₈O₇) ← الجزيء ← الذرات (كربون وهيدروجين وأكسجين).' },
    { id: 'water', name: 'زجاجة مياه', desc: 'من الزجاجة للماء والذرات · ٥ مراحل', art: 'water', stages: WATER_STAGES,
      note: 'نفس فكرة الدرس مطبقة على زجاجة المياه: زجاجة مياه ← ماء ← الماء (H₂O) ← جزيئات الماء ← ذرات الهيدروجين والأكسجين.' }
  ];

  var STAGES = OBJECTS[0].stages;

  /* ---------- عناصر الصفحة ---------- */
  var vList = document.getElementById('vList');
  var vJourney = document.getElementById('vJourney');
  var stageEl = document.getElementById('stage3d');
  var canvas = document.getElementById('c3d');
  var badgeEl = document.getElementById('stageBadge');
  var kickerEl = document.getElementById('sKicker');
  var nameEl = document.getElementById('sName');
  var textEl = document.getElementById('sText');
  var formulaEl = document.getElementById('sFormula');
  var legendEl = document.getElementById('sLegend');
  var chipsEl = document.getElementById('chips');
  var countEl = document.getElementById('jCount');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');

  var idx = 0;
  var started = false;

  /* ---------- Three.js ---------- */
  var T = THREE;
  var ok = !!(T && window.WebGLRenderingContext);
  var renderer = null, scene = null, camera = null, clock = null;
  var drift = null, inner = null, t0 = 0, raf = 0, live = false;

  function lights() {
    var hemi = new T.HemisphereLight(0xCFE4FF, 0x14141A, 0.62);
    scene.add(hemi);

    var key = new T.DirectionalLight(0xFFF2DE, 2.9);
    key.position.set(4.5, 7.5, 6);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -7;
    key.shadow.camera.right = 7;
    key.shadow.camera.top = 7;
    key.shadow.camera.bottom = -7;
    key.shadow.radius = 3;
    key.shadow.bias = -0.0015;
    scene.add(key);

    var fill = new T.DirectionalLight(0x4353F3, 1.5);
    fill.position.set(-6, 3, -4);
    scene.add(fill);

    var rim = new T.PointLight(0x7C8BFF, 9, 26, 2);
    rim.position.set(-2.5, 2.2, 4.5);
    scene.add(rim);
  }

  function initThree() {
    if (!ok) { stageEl.classList.add('fail'); return false; }
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      ok = false; stageEl.classList.add('fail'); return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    if (T.ACESFilmicToneMapping) renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    scene = new T.Scene();
    scene.fog = new T.Fog(0x0d0d0d, 24, 46);
    camera = new T.PerspectiveCamera(26, 1, 0.1, 160);
    camera.position.set(0, 1.5, 14.8);
    camera.lookAt(0, 0, 0);
    lights();
    clock = new T.Clock();
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stageEl);
    return true;
  }

  function resize() {
    if (!renderer) return;
    var w = stageEl.clientWidth || 320, h = stageEl.clientHeight || 320;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function clearScene() {
    if (!scene) return;
    for (var i = scene.children.length - 1; i >= 0; i--) {
      var ch = scene.children[i];
      if (ch.isLight) continue;
      scene.remove(ch);
      ch.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          var m = o.material;
          if (m.map) m.map.dispose();
          m.dispose();
        }
      });
    }
    drift = null; inner = null;
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!live || !renderer) return;
    var t = clock.getElapsedTime();
    var el = t - t0;
    if (drift) {
      var p = (el / drift.userData.period) % 1;
      drift.position.x = drift.userData.amp * (1 - 2 * p);
      drift.position.y = Math.sin(el * 0.5) * 0.045;
    }
    if (inner) {
      var sp = drift && drift.userData.spin;
      inner.rotation.y = (inner.userData.baseY || 0) + el * (sp || 0);
    }
    camera.position.y = 1.5 + Math.sin(t * 0.32) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  /* ---------- التنقل بين المراحل ---------- */
  function chips() {
    chipsEl.innerHTML = '';
    for (var i = 0; i < STAGES.length; i++) {
      var d = document.createElement('button');
      d.className = 'chip' + (i === idx ? ' on' : (i < idx ? ' seen' : ''));
      d.type = 'button';
      d.setAttribute('aria-label', STAGES[i].name);
      (function (k) { d.addEventListener('click', function () { go(k); }); })(i);
      chipsEl.appendChild(d);
    }
  }

  function render() {
    var s = STAGES[idx];
    countEl.textContent = ar(idx + 1) + ' من ' + ar(STAGES.length);
    kickerEl.textContent = s.kicker;
    nameEl.textContent = s.name;
    textEl.innerHTML = s.text;
    badgeEl.textContent = s.badge || '';
    formulaEl.textContent = s.formula || '';
    legendEl.innerHTML = '';
    for (var i = 0; i < (s.legend || []).length; i++) {
      var sp = document.createElement('span');
      var dot = document.createElement('i');
      dot.style.boxShadow = '0 0 0 1px rgba(255,255,255,.35)';
      dot.style.background = s.legend[i][0];
      sp.appendChild(dot);
      sp.appendChild(document.createTextNode(s.legend[i][1]));
      legendEl.appendChild(sp);
    }
    prevBtn.disabled = idx === 0;
    nextBtn.textContent = idx === STAGES.length - 1 ? 'من الأول' : 'اللى بعده';
    chips();
    buildStage(s);
  }

  function go(i) {
    idx = Math.max(0, Math.min(STAGES.length - 1, i));
    render();
  }

  var STILL = /[?&]still=1/.test(location.search);

  /* ---------- مراحل الصور: بارالاكس بطبقات ---------- */
  var parEl = document.getElementById('par');
  var parMain = document.getElementById('parMain');
  var parBack = document.getElementById('parBack');
  var parGlow = document.getElementById('parGlow');
  var parShadow = document.getElementById('parShadow');
  var parRaf = 0, parCfg = null, parT0 = 0;
  var imgFail = {};

  function stopThree() {
    live = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    canvas.style.display = 'none';
  }

  function stopPar() {
    if (parRaf) { cancelAnimationFrame(parRaf); parRaf = 0; }
    parEl.hidden = true;
    parMain.removeAttribute('src');
    parBack.removeAttribute('src');
  }

  function parLoop() {
    parRaf = requestAnimationFrame(parLoop);
    var el = (performance.now() - parT0) / 1000;
    var p = (el / parCfg.period) % 1;
    var x = STILL ? 0 : parCfg.amp * (1 - 2 * p);
    var bob = Math.sin(el * 0.7) * 2.2;
    parMain.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + bob.toFixed(2) + 'px,0) scale(' + (1 + 0.012 * Math.sin(el * 0.5)).toFixed(4) + ')';
    parBack.style.transform = 'translate3d(' + (x * parCfg.back).toFixed(2) + 'px,' + (bob * 0.45).toFixed(2) + 'px,0) scale(1.06)';
    parGlow.style.transform = 'translate(-50%,-50%) translate3d(' + (x * 0.16).toFixed(2) + 'px,0,0)';
    parShadow.style.transform = 'translateX(calc(-50% + ' + (x * 0.78).toFixed(2) + 'px))';
  }

  function startPar(s) {
    stopThree();
    parEl.hidden = false;
    parCfg = s.par || { amp: 22, period: 32, back: 0.34 };
    if (parMain.getAttribute('src') !== s.img) {
      parMain.src = s.img;
      parBack.src = s.img;
    }
    parMain.onerror = function () {
      imgFail[s.build] = true;
      stopPar();
      buildStage(s);
    };
    parT0 = performance.now();
    if (!parRaf) parLoop();
  }

  function buildStage(s) {
    if (s.img && !imgFail[s.build]) { startPar(s); return; }
    if (!ok) return;
    if (!renderer && !initThree()) return;
    stopPar();
    canvas.style.display = 'block';
    clearScene();
    var built = BUILD[s.build]();
    drift = new T.Group();
    drift.userData.amp = STILL ? 0 : s.amp;
    drift.userData.period = s.period;
    drift.userData.spin = STILL ? 0 : s.spin;
    inner = built;
    drift.add(built);
    scene.add(drift);
    t0 = clock.getElapsedTime();
    resize();
    if (!live) { live = true; frame(); }
  }

  var ART = {
    sphinx: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="pyrA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3AD7C6"/><stop offset="1" stop-color="#4353F3"/></linearGradient><linearGradient id="pyrB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FA8FF"/><stop offset="1" stop-color="#4353F3"/></linearGradient></defs><ellipse cx="60" cy="84" rx="52" ry="6" fill="#4353F3" opacity=".18"/><path d="M14 80 L40 26 L66 80 Z" fill="url(#pyrA)" opacity=".95"/><path d="M40 26 L52 80 L66 80 Z" fill="#0d0d0d" opacity=".28"/><path d="M62 80 L86 38 L110 80 Z" fill="url(#pyrB)" opacity=".7"/><path d="M86 38 L96 80 L110 80 Z" fill="#0d0d0d" opacity=".3"/><path d="M22 80 h22 c0 -5 -4 -8 -9 -8 h-4 c-5 0 -9 3 -9 8 z" fill="#2DD4BF" opacity=".55"/></svg>',
    water: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="wtB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DFF1FF"/><stop offset="1" stop-color="#8FC6F2"/></linearGradient><linearGradient id="wtW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FD3F7"/><stop offset="1" stop-color="#2C7FD6"/></linearGradient></defs><ellipse cx="60" cy="86" rx="26" ry="4" fill="#4353F3" opacity=".2"/><rect x="52" y="12" width="16" height="8" rx="3" fill="#4353F3"/><path d="M50 20 h20 v10 l6 10 v40 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 v-40 l6 -10 z" fill="url(#wtB)" stroke="#C8E2F7" stroke-width="1.5"/><path d="M46 52 h28 v28 a6 6 0 0 1 -6 6 h-16 a6 6 0 0 1 -6 -6 z" fill="url(#wtW)" opacity=".9"/><path d="M52 30 l-4 8 v26" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="3" fill="none"/></svg>',
    lemon: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><radialGradient id="lmA" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF08A"/><stop offset="0.6" stop-color="#F2D03B"/><stop offset="1" stop-color="#B99215"/></radialGradient></defs><ellipse cx="60" cy="84" rx="38" ry="5" fill="#4353F3" opacity=".2"/><ellipse cx="60" cy="52" rx="30" ry="24" fill="url(#lmA)"/><ellipse cx="60" cy="52" rx="30" ry="24" fill="none" stroke="#FFF6B0" stroke-opacity=".5" stroke-width="2"/><path d="M60 28 q6 -8 14 -8 q-4 8 -14 8 z" fill="#2DD4BF" opacity=".8"/><ellipse cx="50" cy="44" rx="8" ry="5" fill="#FFFFFF" opacity=".25"/></svg>',
    nail: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="nA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D2DE"/><stop offset="1" stop-color="#7A8494"/></linearGradient><linearGradient id="nB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B4703A"/><stop offset="1" stop-color="#6B3A22"/></linearGradient></defs><ellipse cx="60" cy="84" rx="36" ry="5" fill="#4353F3" opacity=".2"/><g transform="rotate(28 60 48)"><rect x="52" y="12" width="16" height="10" rx="3" fill="url(#nA)"/><rect x="55" y="20" width="10" height="40" fill="url(#nA)"/><path d="M55 60 L60 78 L65 60 Z" fill="#8A94A4"/><path d="M55 20 L65 20 L65 44 L55 40 Z" fill="url(#nB)" opacity=".85"/><circle cx="60" cy="32" r="4" fill="#6B3A22" opacity=".7"/></g></svg>',
    pencil: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="pA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FA8FF"/><stop offset="1" stop-color="#4353F3"/></linearGradient></defs><ellipse cx="60" cy="84" rx="40" ry="5" fill="#4353F3" opacity=".2"/><g transform="rotate(-32 60 48)"><rect x="30" y="40" width="46" height="16" rx="3" fill="url(#pA)"/><path d="M76 40 L96 48 L76 56 Z" fill="#E9F0FA"/><path d="M88 45 L96 48 L88 51 Z" fill="#2A2C36"/><rect x="30" y="40" width="8" height="16" rx="3" fill="#3AD7C6" opacity=".8"/></g></svg>',
    salt: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="sA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EAF6FF"/><stop offset="1" stop-color="#9FB3CE"/></linearGradient><linearGradient id="sB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3AD7C6"/><stop offset="1" stop-color="#4353F3"/></linearGradient></defs><ellipse cx="60" cy="82" rx="42" ry="6" fill="#4353F3" opacity=".18"/><path d="M30 44 L60 28 L90 44 L60 60 Z" fill="url(#sA)" opacity=".95"/><path d="M30 44 L60 60 L60 84 L30 68 Z" fill="#8FA8FF" opacity=".65"/><path d="M90 44 L60 60 L60 84 L90 68 Z" fill="url(#sB)" opacity=".8"/><path d="M74 30 L86 22 L98 30 L86 38 Z" fill="url(#sA)" opacity=".55"/></svg>',
    glass: '<svg viewBox="0 0 120 96" aria-hidden="true"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FE8FF" stop-opacity=".85"/><stop offset="1" stop-color="#4353F3" stop-opacity=".55"/></linearGradient></defs><ellipse cx="60" cy="84" rx="40" ry="5" fill="#4353F3" opacity=".2"/><path d="M34 22 h52 l-7 56 a6 6 0 0 1 -6 5 h-26 a6 6 0 0 1 -6 -5 z" fill="url(#gA)" stroke="#BFEFFF" stroke-opacity=".55" stroke-width="2"/><path d="M42 28 l5 46" stroke="#EAFBFF" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M72 30 l-3 22" stroke="#EAFBFF" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/></svg>'
  };

  function renderCards() {
    var grid = document.getElementById('objGrid');
    if (!grid) return;
    grid.innerHTML = '';
    OBJECTS.forEach(function (o, i) {
      var b = document.createElement('button');
      b.className = 'objCard';
      b.type = 'button';
      b.innerHTML = '<span class="objArt">' + (ART[o.art] || '') + '</span>' +
        '<span class="objTxt"><span class="objName"></span><span class="objDesc"></span></span>' +
        '<span class="objGo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></span>';
      b.querySelector('.objName').textContent = o.name;
      b.querySelector('.objDesc').textContent = o.desc;
      b.addEventListener('click', function () { openObject(i); });
      grid.appendChild(b);
    });
  }

  function openObject(i) {
    var o = OBJECTS[i];
    if (!o) return;
    STAGES = o.stages;
    var t = document.querySelector('.jTitle');
    if (t) t.textContent = o.name;
    var nt = document.getElementById('srcNote');
    if (nt && o.note) nt.textContent = o.note;
    openJourney();
  }

  function openJourney() {
    vList.classList.remove('on');
    vJourney.classList.add('on');
    window.scrollTo(0, 0);
    go(0);
  }

  function closeJourney() {
    vJourney.classList.remove('on');
    vList.classList.add('on');
    live = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (parRaf) { cancelAnimationFrame(parRaf); parRaf = 0; }
    window.scrollTo(0, 0);
  }

  renderCards();
  /* لينك مباشر لشئ معين: origin.html?obj=glass */
  (function () {
    var q = /[?&]obj=([a-z0-9_-]+)/i.exec(location.search);
    if (!q) return;
    for (var i = 0; i < OBJECTS.length; i++) {
      if (OBJECTS[i].id === q[1]) {
        var t = document.querySelector('.jTitle');
        if (t) t.textContent = OBJECTS[i].name;
        STAGES = OBJECTS[i].stages;
        break;
      }
    }
  })();

  /* لينك مباشر لمرحلة: origin.html?s=3 */
  (function () {
    var m = /[?&]s=(\d)/.exec(location.search);
    if (m) {
      var k = Math.max(1, Math.min(STAGES.length, +m[1])) - 1;
      setTimeout(function () {
        vList.classList.remove('on');
        vJourney.classList.add('on');
        go(k);
      }, 0);
    }
  })();
  document.getElementById('jBack').addEventListener('click', closeJourney);
  prevBtn.addEventListener('click', function () { if (idx > 0) go(idx - 1); });
  nextBtn.addEventListener('click', function () { go(idx === STAGES.length - 1 ? 0 : idx + 1); });

  /* ---------- أدوات الرسم ---------- */
  var BUILD = {};

  function mat(color, o) {
    o = o || {};
    return new T.MeshStandardMaterial({
      color: color,
      roughness: o.roughness === undefined ? 0.75 : o.roughness,
      metalness: o.metalness === undefined ? 0.05 : o.metalness,
      flatShading: !!o.flat,
      transparent: !!o.opacity,
      opacity: o.opacity === undefined ? 1 : o.opacity,
      emissive: o.emissive || 0x000000,
      emissiveIntensity: o.emissiveIntensity === undefined ? 1 : o.emissiveIntensity
    });
  }

  function ball(r, color, o) {
    var m = new T.Mesh(new T.SphereGeometry(r, 32, 24), mat(color, o));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function shadowFloor(y, opacity) {
    var g = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: opacity === undefined ? 0.42 : opacity }));
    g.rotation.x = -Math.PI / 2;
    g.position.y = y;
    g.receiveShadow = true;
    return g;
  }

  function ell(rx, ry, rz, color, o, seg) {
    var m = new T.Mesh(new T.SphereGeometry(1, seg || 36, Math.round((seg || 36) * 0.75)), mat(color, o));
    m.scale.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function stick(a, b, r, color, op) {
    var dir = new T.Vector3().subVectors(b, a);
    var len = dir.length();
    var m = new T.Mesh(new T.CylinderGeometry(r, r, len, 14, 1), mat(color, { roughness: 0.4, metalness: 0.25, opacity: op }));
    m.position.copy(a).add(dir.clone().multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
    m.castShadow = !op;
    return m;
  }

  function labelSprite(txt, x, y, z) {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 128;
    var cx = cv.getContext('2d');
    cx.font = 'bold 92px Outfit, Arial, sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillStyle = 'rgba(8,14,22,.55)';
    cx.fillText(txt, 130, 68);
    cx.fillStyle = '#EAF7FF';
    cx.fillText(txt, 128, 64);
    var tex = new T.CanvasTexture(cv);
    tex.anisotropy = 4;
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.82, 0.41, 1);
    sp.position.set(x, y, z);
    return sp;
  }

  /* ============ ١) أبو الهول ============ */
  BUILD.sphinx = function () {
    var g = new T.Group();
    var stone = mat(0xCFAF80, { roughness: 0.9 });
    var stone2 = mat(0xC0A070, { roughness: 0.94 });
    var stoneD = mat(0x9C7F52, { roughness: 0.96 });

    g.add(shadowFloor(-1.8, 0.45));

    var plinth = new T.Mesh(new T.BoxGeometry(6.1, 0.4, 2.5), mat(0x6A5940, { roughness: 1 }));
    plinth.position.y = -1.6; plinth.castShadow = true; plinth.receiveShadow = true; g.add(plinth);

    var bodyGeo = T.CapsuleGeometry ? new T.CapsuleGeometry(0.52, 2.6, 10, 26) : new T.CylinderGeometry(0.52, 0.52, 3.6, 26);
    var body = new T.Mesh(bodyGeo, stone);
    body.rotation.z = Math.PI / 2;
    body.position.set(-0.55, -0.85, 0);
    body.castShadow = true; body.receiveShadow = true; g.add(body);

    var haunch = ell(0.68, 0.66, 0.62, 0xC0A070, { roughness: 0.94 });
    haunch.position.set(-1.9, -0.88, 0); g.add(haunch);


    var chest = ell(0.66, 0.78, 0.64, 0xCFAF80, { roughness: 0.9 });
    chest.position.set(1.15, -0.75, 0); g.add(chest);

    [-1, 1].forEach(function (sd) {
      var leg = new T.Mesh(new T.BoxGeometry(2.0, 0.34, 0.4), stone2);
      leg.position.set(2.0, -1.18, sd * 0.36); leg.castShadow = true; leg.receiveShadow = true; g.add(leg);

      var toe = ell(0.18, 0.14, 0.19, 0xC0A070, { roughness: 0.94 });
      toe.position.set(3.02, -1.18, sd * 0.36); g.add(toe);

      var rp = new T.Mesh(new T.BoxGeometry(0.7, 0.3, 0.36), stone2);
      rp.position.set(-2.5, -1.2, sd * 0.4); rp.castShadow = true; g.add(rp);

      var lap = new T.Mesh(new T.BoxGeometry(0.3, 0.82, 0.14), stone2);
      lap.position.set(1.52, -0.12, sd * 0.42); lap.rotation.z = 0.05; lap.castShadow = true; g.add(lap);

      var eye = ell(0.065, 0.05, 0.035, 0x4A3820, { roughness: 1 });
      eye.position.set(1.8, 0.38, sd * 0.21); g.add(eye);
    });

    var neck = new T.Mesh(new T.CylinderGeometry(0.38, 0.5, 0.6, 22), stone);
    neck.position.set(1.12, -0.42, 0); neck.castShadow = true; g.add(neck);

    var collar = new T.Mesh(new T.CylinderGeometry(1.02, 1.12, 0.26, 4, 1), stone);
    collar.rotation.y = Math.PI / 4; collar.position.set(1.12, -0.4, 0); collar.castShadow = true; g.add(collar);

    var nemes = new T.Mesh(new T.CylinderGeometry(0.56, 1.18, 1.3, 4, 1), stone2);
    nemes.rotation.y = Math.PI / 4;
    nemes.position.set(1.15, 0.26, 0);
    nemes.castShadow = true; nemes.receiveShadow = true; g.add(nemes);

    var face = ell(0.56, 0.6, 0.52, 0xDDBF92, { roughness: 0.86 });
    face.position.set(1.38, 0.28, 0); g.add(face);

    var nose = new T.Mesh(new T.BoxGeometry(0.16, 0.18, 0.2), stone);
    nose.position.set(1.94, 0.24, 0); g.add(nose);

    var beard = new T.Mesh(new T.BoxGeometry(0.24, 0.34, 0.28), stone);
    beard.position.set(1.78, -0.22, 0); g.add(beard);

    /* هرمين بعيدين فى الخلفية (شكل تعبيرى) */
    [[-8, -22, 2.2, 3.4], [-3.6, -26, 2.8, 4.4]].forEach(function (p) {
      var pyr = new T.Mesh(new T.ConeGeometry(p[2], p[3], 4, 1), mat(0x23232B, { roughness: 1 }));
      pyr.rotation.y = Math.PI / 4;
      pyr.position.set(p[0], p[3] / 2 - 1.8, p[1]);
      g.add(pyr);
    });

    g.userData.baseY = Math.PI;   /* وشه ناحية الشمال زى ما بيتحرك */
    return g;
  };

  /* ============ ٢) صخر الحجر الجيرى ============ */
  function rockGeo(seed, r) {
    var geo = new T.IcosahedronGeometry(1, 4);
    var pos = geo.attributes.position;
    var v = new T.Vector3();
    for (var i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      var n = v.clone().normalize();
      var d = 1
        + 0.24 * Math.sin(n.x * 2.9 + n.y * 2.1 + seed) * Math.cos(n.z * 2.4 + n.x * 1.7 + seed)
        + 0.13 * Math.sin(n.y * 5.3 + n.z * 3.7 + seed * 1.7)
        + 0.06 * Math.cos(n.x * 8.1 - n.y * 6.3 + seed * 2.3);
      v.copy(n).multiplyScalar(r * d);
      pos.setXYZ(i, v.x, v.y * 0.82, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }


  /* ---------- موديلات 3D حقيقية (GLB/glTF) ---------- */
  var SPHINX_FIT = 6.4, SPHINX_YAW = Math.PI * 1.5;
  var MODEL_CACHE = {}, gltfLoader = null;
  function loadGLTF(url, cb, fit) {
    fit = fit || 5.4;
    if (MODEL_CACHE[url]) { cb(MODEL_CACHE[url].clone(true)); return; }
    if (!gltfLoader) gltfLoader = new GLTFLoader();
    gltfLoader.load(url, function (g) {
      var o = g.scene;
      var box = new T.Box3().setFromObject(o);
      var c = box.getCenter(new T.Vector3());
      var sz = box.getSize(new T.Vector3());
      o.position.sub(c);
      var md = Math.max(sz.x, sz.y, sz.z) || 1;
      var wrap = new T.Group();
      wrap.add(o);
      wrap.scale.setScalar(fit / md);
      o.traverse(function (n) {
        if (n.isMesh) {
          n.castShadow = true; n.receiveShadow = true;
          if (n.material) {
            if (n.material.map) n.material.map.anisotropy = 4;
            n.material.side = T.FrontSide;
          }
        }
      });
      MODEL_CACHE[url] = wrap;
      cb(wrap.clone(true));
    }, undefined, function () { cb(null); });
  }

  BUILD.sphinxModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.45, 0.4));
    var qs = new URLSearchParams(location.search);
    var yaw = qs.get('yaw');
    g.userData.baseY = yaw !== null && yaw !== '' ? (+yaw) * Math.PI / 180 : SPHINX_YAW;
    loadGLTF(qs.get('sphinx') || 'assets/models/sphinx/scene.gltf', function (m) {
      if (m) { g.add(m); }
      else { g.add(BUILD.sphinx()); }
    }, +(qs.get('fit') || SPHINX_FIT));
    return g;
  };

  BUILD.rockModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.38));
    loadGLTF((new URLSearchParams(location.search)).get('model') || 'assets/models/boulder_01/rock_mesh.gltf', function (m) {
      if (m) { g.add(m); }
      else { g.add(BUILD.rock()); }
    });
    return g;
  };

  BUILD.rock = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.7, 0.5));

    var rock = new T.Mesh(rockGeo(0.7, 1.72), mat(0xCFC2A5, { roughness: 0.98 }));
    rock.position.y = -0.06;
    rock.castShadow = true; rock.receiveShadow = true;
    g.add(rock);

    var chip1 = new T.Mesh(rockGeo(2.3, 0.52), mat(0xC5B79A, { roughness: 1 }));
    chip1.position.set(1.75, -1.24, 0.55); chip1.rotation.set(0.4, 0.9, 0.2);
    chip1.castShadow = true; g.add(chip1);

    var chip2 = new T.Mesh(rockGeo(4.1, 0.36), mat(0xD6C9AC, { roughness: 1 }));
    chip2.position.set(-1.5, -1.4, 0.9); chip2.rotation.set(0.7, 0.2, 1.1);
    chip2.castShadow = true; g.add(chip2);

    return g;
  };

  /* ============ ٣) مادة كربونات الكالسيوم ============ */
  BUILD.powder = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.8, 0.42));

    var dish = new T.Mesh(new T.CylinderGeometry(2.05, 1.85, 0.16, 64), mat(0x4A5568, { metalness: 0.6, roughness: 0.3 }));
    dish.position.y = -1.04; dish.castShadow = true; dish.receiveShadow = true; g.add(dish);

    var rim = new T.Mesh(new T.TorusGeometry(2.02, 0.06, 12, 64), mat(0x9FB0C4, { metalness: 0.85, roughness: 0.22 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = -0.97; g.add(rim);

    var prof = [
      [1.55, 0.0], [1.5, 0.08], [1.38, 0.24], [1.18, 0.44],
      [0.95, 0.64], [0.70, 0.82], [0.45, 0.94], [0.22, 1.02], [0.0, 1.05]
    ].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var geo = new T.LatheGeometry(prof, 72);
    var pos = geo.attributes.position, v = new T.Vector3(), i;
    for (i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      var n = v.clone().normalize();
      var d = 1 + 0.10 * Math.sin(n.x * 9 + n.z * 7) + 0.07 * Math.cos(n.y * 12 + n.x * 6) + 0.05 * Math.sin(n.z * 15 + 1.7);
      pos.setXYZ(i, v.x * d, v.y * d, v.z * d);
    }
    geo.computeVertexNormals();

    var mound = new T.Mesh(geo, mat(0xF3F4F0, { roughness: 1, flatShading: true }));
    mound.scale.set(1.22, 1.0, 1.22);
    mound.position.y = -0.95;
    mound.castShadow = true; mound.receiveShadow = true;
    g.add(mound);

    var N = 110, arr = new Float32Array(N * 3);
    for (i = 0; i < N; i++) {
      var a = Math.random() * Math.PI * 2, rr = Math.random() * 1.75, h = Math.random() * 0.9;
      arr[i * 3] = Math.cos(a) * rr;
      arr[i * 3 + 1] = -0.9 + h;
      arr[i * 3 + 2] = Math.sin(a) * rr;
    }
    var pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(arr, 3));
    g.add(new T.Points(pg, new T.PointsMaterial({ color: 0xFFFFFF, size: 0.055, transparent: true, opacity: 0.7, depthWrite: false })));

    return g;
  };

  /* ============ ٤) جزيئات كربونات الكالسيوم ============ */
  BUILD.molecules = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.05, 0.35));

    function unit() {
      var u = new T.Group();
      u.add(ball(0.26, C.c, { roughness: 0.45 }));
      for (var i = 0; i < 3; i++) {
        var a = Math.PI / 2 + i * (Math.PI * 2 / 3);
        var x = Math.cos(a) * 0.62, y = Math.sin(a) * 0.62;
        var o = ball(0.245, C.o, { roughness: 0.42 });
        o.position.set(x, y, 0);
        u.add(o);
        u.add(stick(new T.Vector3(0, 0, 0), new T.Vector3(x, y, 0), 0.075, 0xB9C0C7));
      }
      var ca = ball(0.44, C.ca, { roughness: 0.3, metalness: 0.55 });
      ca.position.set(0, 0, 1.2);
      u.add(ca);
      u.add(stick(new T.Vector3(0, 0, 0), new T.Vector3(0, 0, 1.2), 0.028, 0x8B96A8, 0.35));
      return u;
    }

    var spots = [
      [-1.85, 0.85, -0.4, 1.0],
      [0.05, 0.35, 0.5, 0.9],
      [1.75, 1.15, -0.8, 0.95],
      [-1.0, -0.95, 0.9, 0.85],
      [0.95, -1.25, -0.6, 0.8],
      [2.15, -0.6, 1.2, 0.75]
    ];
    spots.forEach(function (s, k) {
      var u = unit();
      u.position.set(s[0], s[1], s[2]);
      u.rotation.set(k * 0.55, k * 0.9, k * 0.4);
      u.scale.setScalar(s[3]);
      g.add(u);
    });

    return g;
  };

  /* ============ ٥) الذرات ============ */
  BUILD.atoms = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.15, 0.32));

    var ca = ball(0.78, C.ca, { roughness: 0.28, metalness: 0.6 });
    ca.position.set(-1.95, -0.15, 0);
    g.add(ca);
    g.add(labelSprite('Ca', -1.95, 1.12, 0));

    var c = ball(0.54, C.c, { roughness: 0.4 });
    c.position.set(-0.05, 0.75, 0.15);
    g.add(c);
    g.add(labelSprite('C', -0.05, 1.55, 0.15));

    var os = [[1.15, 0.95, -0.15], [0.95, -0.5, 0.75], [1.9, 0.1, 1.15]];
    os.forEach(function (p) {
      var o = ball(0.5, C.o, { roughness: 0.4 });
      o.position.set(p[0], p[1], p[2]);
      g.add(o);
      g.add(labelSprite('O', p[0], p[1] + 0.8, p[2]));
    });

    return g;
  };

  /* =========================================================
     أشكال ومواد المراحل العامة (سليكا، ملح، كربون، صدأ، مية...)
     ========================================================= */
  var EL = { Si: 0x9AA7B8, O: 0xE2453F, Na: 0x8E7CF0, Cl: 0x3AD7C6, C: 0x3B3C46, H: 0xE8EDF5, Fe: 0xB4703A };

  /* جزيئات: ذرة مركزية + عدد من الذرات حوالينها */
  function moleculeUnits(spec) {
    return function () {
      var g = new T.Group();
      g.add(shadowFloor(-2.05, 0.35));
      function unit() {
        var u = new T.Group();
        u.add(ball(spec.cr, spec.cc, { roughness: 0.34, metalness: 0.25 }));
        for (var i = 0; i < spec.n; i++) {
          var a = -Math.PI / 2 + i * (Math.PI * 2 / spec.n);
          var x = Math.cos(a) * spec.d, y = Math.sin(a) * spec.d;
          var o = ball(spec.lr, spec.lc, { roughness: 0.4 });
          o.position.set(x, y, 0);
          u.add(o);
          u.add(stick(new T.Vector3(0, 0, 0), new T.Vector3(x, y, 0), 0.07, 0xB9C0C7));
        }
        return u;
      }
      var spots = [
        [-1.75, 0.85, -0.4, 1.0], [0.1, 0.3, 0.55, 0.9], [1.7, 1.1, -0.8, 0.95],
        [-0.95, -0.95, 0.9, 0.85], [0.95, -1.2, -0.6, 0.8], [2.05, -0.65, 1.2, 0.75]
      ];
      spots.forEach(function (sp, k) {
        var u = unit();
        u.position.set(sp[0], sp[1], sp[2]);
        u.rotation.set(k * 0.55, k * 0.9, k * 0.4);
        u.scale.setScalar(sp[3]);
        g.add(u);
      });
      return g;
    };
  }

  /* ذرات: ذرة كبيرة + ذرات صغيرة بليبل */
  function atomSet(spec) {
    return function () {
      var g = new T.Group();
      g.add(shadowFloor(-2.15, 0.32));
      var big = ball(spec.cr, spec.cc, { roughness: 0.28, metalness: 0.5 });
      big.position.set(-1.85, -0.1, 0);
      g.add(big);
      g.add(labelSprite(spec.cLabel, -1.85, spec.cr + 0.42, 0));
      var spots = spec.spots;
      spots.forEach(function (p) {
        var o = ball(spec.lr, spec.lc, { roughness: 0.4 });
        o.position.set(p[0], p[1], p[2]);
        g.add(o);
        g.add(labelSprite(spec.lLabel, p[0], p[1] + spec.lr + 0.32, p[2]));
      });
      return g;
    };
  }

  /* ============ كوباية زجاج ============ */
  var ENV_TEX = null;
  function glassEnv() {
    if (ENV_TEX) return ENV_TEX;
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 128;
    var cx = cv.getContext('2d');
    var gr = cx.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#cfe4ff'); gr.addColorStop(0.45, '#5b6bb8');
    gr.addColorStop(0.55, '#1a1b22'); gr.addColorStop(1, '#0d0d0d');
    cx.fillStyle = gr; cx.fillRect(0, 0, 256, 128);
    cx.fillStyle = 'rgba(255,255,255,.85)';
    cx.fillRect(150, 10, 26, 46);
    cx.fillStyle = 'rgba(160,220,255,.55)';
    cx.fillRect(40, 18, 14, 60);
    var tex = new T.CanvasTexture(cv);
    tex.mapping = T.EquirectangularReflectionMapping;
    tex.colorSpace = T.SRGBColorSpace;
    ENV_TEX = tex;
    return tex;
  }

  BUILD.glassModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.5, 0.4));
    var qs = new URLSearchParams(location.search);
    loadGLTF(qs.get('glass') || 'assets/models/glass_cup/scene.gltf', function (m) {
      if (m) {
        var env = glassEnv();
        m.traverse(function (n) {
          if (!n.isMesh) return;
          n.material = new T.MeshPhysicalMaterial({
            color: 0xEAF6FF, metalness: 0, roughness: 0.06,
            transparent: true, opacity: 0.34, side: T.DoubleSide,
            envMap: env, envMapIntensity: 1.6, depthWrite: false,
            clearcoat: 1, clearcoatRoughness: 0.04
          });
          n.castShadow = false; n.receiveShadow = false;
        });
        g.add(m);
      } else { g.add(BUILD.glassShard()); }
    }, +(qs.get('fit') || 5.2));
    return g;
  };

  /* شقفة زجاج (شكل مبنى بالكود — مش سكان) */
  BUILD.glassShard = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.6, 0.4));
    var shape = new T.Shape();
    shape.moveTo(-1.9, -1.25); shape.lineTo(1.7, -1.45); shape.lineTo(2.0, 0.6);
    shape.lineTo(0.55, 1.45); shape.lineTo(-1.2, 0.9); shape.lineTo(-1.9, -1.25);
    var geo = new T.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    geo.center();
    var gm = new T.MeshPhysicalMaterial({
      color: 0xE8F7FF, metalness: 0, roughness: 0.05, transparent: true,
      opacity: 0.34, side: T.DoubleSide, envMap: glassEnv(), envMapIntensity: 2.2,
      clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false
    });
    var shard = new T.Mesh(geo, gm);
    shard.rotation.set(-0.22, 0.5, 0.16);
    shard.scale.setScalar(1.15);
    shard.castShadow = true; shard.receiveShadow = true;
    g.add(shard);
    var edge = new T.LineSegments(new T.EdgesGeometry(geo, 22),
      new T.LineBasicMaterial({ color: 0xD6F1FF, transparent: true, opacity: 0.5 }));
    edge.rotation.copy(shard.rotation); edge.scale.copy(shard.scale);
    g.add(edge);
    return g;
  };

  /* ============ سليكا ============ */
  BUILD.silicaPowder = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.8, 0.42));
    var dish = new T.Mesh(new T.CylinderGeometry(2.05, 1.85, 0.16, 64), mat(0x4A5568, { metalness: 0.6, roughness: 0.3 }));
    dish.position.y = -1.04; dish.castShadow = true; dish.receiveShadow = true; g.add(dish);
    var rim = new T.Mesh(new T.TorusGeometry(2.02, 0.06, 12, 64), mat(0x9FB0C4, { metalness: 0.85, roughness: 0.22 }));
    rim.rotation.x = Math.PI / 2; rim.position.y = -0.97; g.add(rim);
    var prof = [
      [1.55, 0.0], [1.5, 0.08], [1.38, 0.24], [1.18, 0.44],
      [0.95, 0.64], [0.70, 0.82], [0.45, 0.94], [0.22, 1.02], [0.0, 1.05]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    var geo = new T.LatheGeometry(prof, 72);
    var pos = geo.attributes.position, v = new T.Vector3(), i;
    for (i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      var n = v.clone().normalize();
      var d = 1 + 0.10 * Math.sin(n.x * 9 + n.z * 7) + 0.07 * Math.cos(n.y * 12 + n.x * 6) + 0.05 * Math.sin(n.z * 15 + 1.7);
      pos.setXYZ(i, v.x * d, v.y * d, v.z * d);
    }
    geo.computeVertexNormals();
    var mound = new T.Mesh(geo, mat(0xEDEEEA, { roughness: 1, flatShading: true }));
    mound.scale.set(1.22, 1.0, 1.22);
    mound.position.y = -0.95;
    mound.castShadow = true; mound.receiveShadow = true; g.add(mound);
    var N = 110, arr = new Float32Array(N * 3);
    for (i = 0; i < N; i++) {
      var a = Math.random() * Math.PI * 2, rr = Math.random() * 1.75, h = Math.random() * 0.9;
      arr[i * 3] = Math.cos(a) * rr; arr[i * 3 + 1] = -0.9 + h; arr[i * 3 + 2] = Math.sin(a) * rr;
    }
    var pg = new T.BufferGeometry();
    pg.setAttribute('position', new T.BufferAttribute(arr, 3));
    g.add(new T.Points(pg, new T.PointsMaterial({ color: 0xFFFFFF, size: 0.055, transparent: true, opacity: 0.7, depthWrite: false })));
    return g;
  };

  BUILD.silicaMolecules = moleculeUnits({ cr: 0.42, cc: EL.Si, lr: 0.26, lc: EL.O, n: 2, d: 0.72 });
  BUILD.silicaAtoms = atomSet({
    cr: 0.72, cc: EL.Si, cLabel: 'Si', lr: 0.5, lc: EL.O, lLabel: 'O',
    spots: [[0.95, 0.85, 0.1], [1.35, -0.55, 0.65]]
  });

  /* ============ ملح ============ */
  function saltNoiseTex() {
    if (saltNoiseTex._t) return saltNoiseTex._t;
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d');
    var img = x.createImageData(128, 128);
    for (var i = 0; i < img.data.length; i += 4) {
      var v = 150 + Math.random() * 90;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    var t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3);
    saltNoiseTex._t = t; return t;
  }

  function saltMat(o) {
    o = o || {};
    return new T.MeshPhysicalMaterial({
      color: o.color === undefined ? 0xFAFDFF : o.color,
      metalness: 0, roughness: o.roughness === undefined ? 0.16 : o.roughness,
      roughnessMap: saltNoiseTex(),
      clearcoat: 1, clearcoatRoughness: 0.1,
      envMap: glassEnv(), envMapIntensity: o.env === undefined ? 1.25 : o.env,
      transparent: o.opacity !== undefined, opacity: o.opacity === undefined ? 1 : o.opacity,
      flatShading: false
    });
  }

  function saltCube(size, o) {
    o = o || {};
    var r = o.round === undefined ? 0.13 : o.round;
    var h = size / 2, w = h - r;
    var sh = new T.Shape();
    sh.moveTo(-w, -h); sh.lineTo(w, -h); sh.lineTo(w, h); sh.lineTo(-w, h); sh.lineTo(-w, -h);
    var geo = new T.ExtrudeGeometry(sh, { depth: size, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2 });
    geo.center();
    var m = new T.Mesh(geo, saltMat({ roughness: o.roughness, color: o.color, opacity: o.opacity }));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  BUILD.saltGrain = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.4));
    var holder = new T.Group();
    g.add(holder);
    loadGLTF('assets/models/salt_crystal/scene.glb', function (m) {
      if (!m) return;
      m.traverse(function (n) {
        if (!n.isMesh) return;
        n.castShadow = true; n.receiveShadow = true;
        var old = n.material;
        n.material = new T.MeshStandardMaterial({
          map: old && old.map ? old.map : null,
          normalMap: old && old.normalMap ? old.normalMap : null,
          color: 0xFFFFFF, roughness: 0.55, metalness: 0.02
        });
      });
      holder.add(m);
    }, 5.0);
    return g;
  };

  BUILD.saltCrystal = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.05, 0.4));
    var core = saltCube(3.0, { roughness: 0.3 });
    core.rotation.set(0.18, 0.42, 0.1);
    g.add(core);
    var parts = [
      [1.55, 0.55, 0.2, 1.5, 0.3], [-1.5, -0.6, 0.5, 1.35, -0.4],
      [0.3, 1.7, -0.5, 1.2, 0.9], [-0.4, -1.8, -0.3, 1.05, 0.15]
    ];
    parts.forEach(function (p) {
      var c = saltCube(p[3], { roughness: 0.32 });
      c.position.set(p[0], p[1], p[2]);
      c.rotation.set(p[4], p[4] * 1.7, p[4] * 0.6);
      g.add(c);
    });
    return g;
  };

  BUILD.saltBlock = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.9, 0.4));
    var n = 46;
    for (var i = 0; i < n; i++) {
      var sz = 0.32 + Math.random() * 0.34;
      var c = saltCube(sz, { roughness: 0.25 });
      var a = Math.random() * Math.PI * 2;
      var rr = Math.pow(Math.random(), 0.6) * 1.75;
      var y = -1.55 + (1 - rr / 1.75) * 1.5 + Math.random() * 0.25;
      c.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      c.rotation.set(Math.random() * 1.2, Math.random() * 1.6, Math.random() * 1.2);
      g.add(c);
    }
    return g;
  };

  BUILD.saltIons = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.15, 0.34));
    var d = 1.15, n = 3, r = 0.46;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++) {
      var isNa = (i + j + k) % 2 === 0;
      var b = ball(isNa ? 0.5 : 0.44, isNa ? EL.Na : EL.Cl, { roughness: 0.32, metalness: 0.3 });
      b.position.set((i - 1) * d, (j - 1) * d, (k - 1) * d);
      g.add(b);
    }
    return g;
  };

  BUILD.saltAtoms = atomSet({
    cr: 0.8, cc: EL.Na, cLabel: 'Na', lr: 0.62, lc: EL.Cl, lLabel: 'Cl',
    spots: [[1.15, 0.95, 0.1]]
  });

  /* ============ قلم رصاص ============ */
  var C_CARBON = 0x7C8291;

  BUILD.pencilModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.1, 0.4));
    var holder = new T.Group();
    holder.rotation.set(0.16, 0, -0.55);
    g.add(holder);
    loadGLTF('assets/models/pencil/scene.glb', function (m) {
      if (!m) return;
      m.traverse(function (n) {
        if (!n.isMesh) return;
        n.castShadow = true; n.receiveShadow = true;
      });
      holder.add(m);
    }, 6.6);
    return g;
  };

  BUILD.graphiteRod = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.4));
    var rod = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 4.6, 28, 1),
      mat(0x5B616E, { roughness: 0.34, metalness: 0.3 }));
    rod.castShadow = true; rod.receiveShadow = true;
    rod.rotation.z = 0.12;
    g.add(rod);
    var tip = new T.Mesh(new T.ConeGeometry(0.42, 0.9, 28), mat(0x4C515C, { roughness: 0.3, metalness: 0.35 }));
    tip.position.y = -2.75; tip.castShadow = true; g.add(tip);
    for (var i = 0; i < 14; i++) {
      var f = new T.Mesh(new T.BoxGeometry(0.06 + Math.random() * 0.08, 0.012, 0.06 + Math.random() * 0.08),
        mat(0x2B2D36, { roughness: 0.5, metalness: 0.3 }));
      f.position.set((Math.random() - 0.5) * 3.4, -1.95, (Math.random() - 0.5) * 2.2);
      f.rotation.set(Math.random(), Math.random(), Math.random());
      g.add(f);
    }
    return g;
  };

  BUILD.graphiteSheets = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.4));
    for (var i = 0; i < 6; i++) {
      var pl = new T.Mesh(new T.BoxGeometry(3.6 - i * 0.12, 0.075, 2.9 - i * 0.1),
        mat(0x646A78, { roughness: 0.34, metalness: 0.28 }));
      pl.position.set((i - 2.5) * 0.14, -1.15 + i * 0.46, (i % 2 ? 0.16 : -0.12));
      pl.rotation.set(0.04 * (i % 3), 0.14 * i, 0.03 * i);
      pl.castShadow = true; pl.receiveShadow = true;
      g.add(pl);
    }
    return g;
  };

  BUILD.carbonSheet = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.85, 0.36));
    var R = 0.34, d = R * 2.25;
    var rows = 4, cols = 4;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = (c - (cols - 1) / 2) * d * 1.5 + (r % 2 ? d * 0.75 : 0);
        var z = (r - (rows - 1) / 2) * d * 0.87;
        var b = ball(R, C_CARBON, { roughness: 0.3, metalness: 0.55 });
        b.position.set(x, 0, z);
        g.add(b);
        if (c < cols - 1) {
          var bond = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, d * 1.5, 12),
            mat(0x3A3D48, { roughness: 0.5, metalness: 0.4 }));
          bond.rotation.z = Math.PI / 2;
          bond.position.set(x + d * 0.75, 0, z);
          g.add(bond);
        }
      }
    }
    g.rotation.x = -0.62;
    return g;
  };

  BUILD.carbonAtoms = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.05, 0.34));
    var pts = [[0, 0, 0], [1.9, 0.75, 0.2], [-1.75, 0.85, -0.3], [0.15, -1.75, 0.35]];
    pts.forEach(function (p, i) {
      var b = ball(i === 0 ? 0.82 : 0.62, C_CARBON, { roughness: 0.26, metalness: 0.55 });
      b.position.set(p[0], p[1], p[2]);
      g.add(b);
      g.add(labelSprite('C', p[0], p[1] + (i === 0 ? 1.3 : 1.05), p[2]));
      if (i > 0) {
        var a = new T.Vector3(p[0], p[1], p[2]);
        var len = a.length();
        var bond = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, len, 12),
          mat(0x3A3D48, { roughness: 0.5, metalness: 0.4 }));
        bond.position.copy(a.clone().multiplyScalar(0.5));
        bond.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().normalize());
        g.add(bond);
      }
    });
    return g;
  };

  /* ============ مسمار صدأ ============ */
  var RUST = [0x6E3E24, 0x8A4B2A, 0x57301C, 0x7C4526];

  BUILD.nailModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.1, 0.4));
    var holder = new T.Group();
    holder.rotation.set(0.1, 0, 0.62);
    g.add(holder);
    loadGLTF('assets/models/rusty_nail/scene.glb', function (m) {
      if (!m) return;
      m.traverse(function (n) {
        if (!n.isMesh) return;
        n.castShadow = true; n.receiveShadow = true;
      });
      holder.add(m);
    }, 6.2);
    return g;
  };

  BUILD.ironBar = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.4));
    var bar = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 3.4, 40),
      mat(0xB8BFC9, { roughness: 0.18, metalness: 0.95 }));
    bar.castShadow = true; bar.receiveShadow = true;
    g.add(bar);
    var head = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 0.34, 44),
      mat(0xC2C9D3, { roughness: 0.16, metalness: 0.95 }));
    head.position.y = 1.85; head.castShadow = true; g.add(head);
    var tip = new T.Mesh(new T.ConeGeometry(0.62, 1.1, 32),
      mat(0xAEB6C2, { roughness: 0.2, metalness: 0.95 }));
    tip.position.y = -2.25; tip.rotation.x = Math.PI; tip.castShadow = true; g.add(tip);
    return g;
  };

  BUILD.rustCrust = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.0, 0.4));
    var base = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 3.4, 32),
      mat(0x8A4B2A, { roughness: 0.95, metalness: 0.05 }));
    base.castShadow = true; base.receiveShadow = true; g.add(base);
    for (var i = 0; i < 130; i++) {
      var r = 0.1 + Math.random() * 0.22;
      var b = new T.Mesh(new T.IcosahedronGeometry(r, 0),
        mat(RUST[i % RUST.length], { roughness: 0.95, metalness: 0.04, flat: true }));
      var a = Math.random() * Math.PI * 2;
      var y = (Math.random() - 0.5) * 3.2;
      var rad = 0.58 + Math.random() * 0.16;
      b.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
      b.scale.set(1, 0.62, 1);
      b.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      b.castShadow = true;
      g.add(b);
    }
    for (var k = 0; k < 10; k++) {
      var f = new T.Mesh(new T.BoxGeometry(0.5 + Math.random() * 0.4, 0.03, 0.4 + Math.random() * 0.3),
        mat(RUST[k % RUST.length], { roughness: 0.95, metalness: 0.05 }));
      f.position.set((Math.random() - 0.5) * 2.6, -1.95, (Math.random() - 0.5) * 2.2);
      f.rotation.set(Math.random() * 0.4, Math.random() * 3, Math.random() * 0.4);
      g.add(f);
    }
    return g;
  };

  BUILD.rustMolecules = moleculeUnits({ cr: 0.5, cc: EL.Fe, lr: 0.3, lc: EL.O, n: 3, d: 0.85 });

  BUILD.rustAtoms = atomSet({
    cr: 0.78, cc: EL.Fe, cLabel: 'Fe', lr: 0.55, lc: EL.O, lLabel: 'O',
    spots: [[1.15, 0.9, 0.1], [0.15, -1.3, 0.55], [1.45, -0.45, -0.65]]
  });

  /* ============ لمونة ============ */
  BUILD.lemonModel = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.1, 0.4));
    var holder = new T.Group();
    holder.rotation.set(0.12, 0.4, 0.08);
    g.add(holder);
    loadGLTF('assets/models/lemon/scene.glb', function (m) {
      if (!m) return;
      m.traverse(function (n) {
        if (!n.isMesh) return;
        n.castShadow = true; n.receiveShadow = true;
      });
      holder.add(m);
    }, 5.4);
    return g;
  };

  BUILD.lemonJuice = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.9, 0.4));
    var glass = new T.Mesh(new T.CylinderGeometry(1.75, 1.35, 2.3, 48, 1, true),
      new T.MeshPhysicalMaterial({
        color: 0xEAF6FF, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.3,
        side: T.DoubleSide, envMap: glassEnv(), envMapIntensity: 1.5, depthWrite: false
      }));
    glass.position.y = -0.2; g.add(glass);
    var juice = new T.Mesh(new T.CylinderGeometry(1.62, 1.28, 1.5, 48),
      mat(0xE8C43A, { roughness: 0.25, metalness: 0.05, opacity: 0.92 }));
    juice.position.y = -0.55; juice.castShadow = true; g.add(juice);
    for (var i = 0; i < 16; i++) {
      var b = new T.Mesh(new T.SphereGeometry(0.09 + Math.random() * 0.07, 14, 10),
        mat(0xF2D75A, { roughness: 0.3 }));
      b.position.set((Math.random() - 0.5) * 2.1, -1.05 + Math.random() * 0.35, (Math.random() - 0.5) * 2.1);
      g.add(b);
    }
    return g;
  };

  function citricStructure() {
    /* تمثيل مبسط لجزيء حمض الستريك: ٦ كربون + ٨ هيدروجين + ٧ أكسجين */
    var atoms = [], bonds = [];
    var C = 0x3B3C46, H = 0xE8EDF5, O = 0xE2453F;
    var carbons = [[-2.2, 0, 0], [-0.8, 0.55, 0.2], [0.5, -0.15, 0], [1.9, 0.5, 0.15], [0.5, -1.0, 0.3], [2.9, -0.35, -0.2]];
    carbons.forEach(function (p) { atoms.push({ p: p, c: C, r: 0.34, l: 'C' }); });
    var oxys = [[-3.3, 0.6, 0.1], [-2.5, -1.0, 0.2], [-1.1, 1.9, 0.1], [0.2, 0.9, 0.3], [1.3, 1.8, 0.1], [3.4, 1.0, -0.1], [3.0, -1.4, -0.3]];
    oxys.forEach(function (p) { atoms.push({ p: p, c: O, r: 0.29, l: 'O' }); });
    var hyds = [[-3.9, 1.3, 0.1], [-1.6, 2.4, 0.1], [-0.5, 1.0, 0.3], [1.1, 2.3, 0.1], [3.9, 1.5, -0.1], [3.6, -1.9, -0.3], [-0.4, -1.6, 0.4], [1.0, -1.5, 0.4]];
    hyds.forEach(function (p) { atoms.push({ p: p, c: H, r: 0.19, l: 'H' }); });
    for (var i = 0; i < carbons.length; i++) {
      for (var j = i + 1; j < carbons.length; j++) {
        var a = carbons[i], b = carbons[j];
        var d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (d < 1.75) bonds.push([a, b]);
      }
    }
    atoms.forEach(function (at, idx) {
      if (at.l === 'C') return;
      var best = null, bd = 99;
      carbons.forEach(function (c) {
        var d = Math.hypot(at.p[0] - c[0], at.p[1] - c[1], at.p[2] - c[2]);
        if (d < bd) { bd = d; best = c; }
      });
      if (best && bd < 1.8) bonds.push([best, at.p]);
    });
    return { atoms: atoms, bonds: bonds };
  }

  function citricBuild(scale, labels) {
    return function () {
      var g = new T.Group();
      g.add(shadowFloor(-2.3, 0.3));
      var st = citricStructure();
      st.atoms.forEach(function (a) {
        var b = ball(a.r * scale, a.c, { roughness: 0.3, metalness: a.l === 'C' ? 0.4 : 0.2 });
        b.position.set(a.p[0] * scale, a.p[1] * scale, a.p[2] * scale);
        g.add(b);
        if (labels) g.add(labelSprite(a.l, a.p[0] * scale, a.p[1] * scale + a.r * scale + 0.34, a.p[2] * scale));
      });
      st.bonds.forEach(function (pair) {
        var A = new T.Vector3(pair[0][0] * scale, pair[0][1] * scale, pair[0][2] * scale);
        var B = new T.Vector3(pair[1][0] * scale, pair[1][1] * scale, pair[1][2] * scale);
        var mid = A.clone().add(B).multiplyScalar(0.5);
        var len = A.distanceTo(B);
        var rod = new T.Mesh(new T.CylinderGeometry(0.075 * scale, 0.075 * scale, len, 10),
          mat(0x8A93A6, { roughness: 0.5, metalness: 0.4 }));
        rod.position.copy(mid);
        rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
        g.add(rod);
      });
      return g;
    };
  }


  /* ============ زجاجة مياه ============ */
  BUILD.waterBottle = function () {
    var g = new T.Group();
    g.add(shadowFloor(-2.35, 0.4));
    var holder = new T.Group();
    holder.rotation.set(0.05, 0.35, 0.02);
    g.add(holder);
    loadGLTF('assets/models/water_bottle/scene.glb', function (m) {
      if (!m) return;
      m.traverse(function (n) {
        if (!n.isMesh) return;
        n.castShadow = true; n.receiveShadow = true;
      });
      holder.add(m);
    }, 5.6);
    return g;
  };

  BUILD.waterBeaker = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.95, 0.4));
    var glass = new T.Mesh(new T.CylinderGeometry(1.7, 1.45, 2.6, 48, 1, true),
      new T.MeshPhysicalMaterial({
        color: 0xEAF6FF, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.26,
        side: T.DoubleSide, envMap: glassEnv(), envMapIntensity: 1.6, depthWrite: false
      }));
    glass.position.y = -0.15; g.add(glass);
    var water = new T.Mesh(new T.CylinderGeometry(1.6, 1.38, 1.85, 48),
      new T.MeshPhysicalMaterial({
        color: 0x6FC8F5, metalness: 0, roughness: 0.08, transparent: true, opacity: 0.62,
        envMap: glassEnv(), envMapIntensity: 1.2
      }));
    water.position.y = -0.55; water.castShadow = true; g.add(water);
    var surf = new T.Mesh(new T.CircleGeometry(1.6, 48),
      mat(0xBFE9FF, { roughness: 0.15, metalness: 0.1, opacity: 0.85 }));
    surf.rotation.x = -Math.PI / 2; surf.position.y = 0.38; g.add(surf);
    for (var i = 0; i < 14; i++) {
      var b = new T.Mesh(new T.SphereGeometry(0.07 + Math.random() * 0.06, 12, 9),
        mat(0xDFF4FF, { roughness: 0.2, opacity: 0.7 }));
      b.position.set((Math.random() - 0.5) * 2.0, -1.2 + Math.random() * 1.3, (Math.random() - 0.5) * 2.0);
      g.add(b);
    }
    return g;
  };

  /* جزيء الماء: ذرة أكسجين وذرتين هيدروجين بزاوية مائلة */
  function waterUnit(scale, labels) {
    var u = new T.Group();
    var rO = 0.5 * scale, rH = 0.3 * scale, d = 1.05 * scale;
    var ang = 52.25 * Math.PI / 180;
    var O = [0, 0, 0];
    var H1 = [Math.sin(ang) * d, -Math.cos(ang) * d, 0];
    var H2 = [-Math.sin(ang) * d, -Math.cos(ang) * d, 0];
    var o = ball(rO, EL.O, { roughness: 0.3, metalness: 0.2 });
    o.position.set(O[0], O[1], O[2]); u.add(o);
    [H1, H2].forEach(function (p) {
      var h = ball(rH, EL.H, { roughness: 0.45 });
      h.position.set(p[0], p[1], p[2]); u.add(h);
    });
    [H1, H2].forEach(function (p) {
      var A = new T.Vector3(O[0], O[1], O[2]);
      var B = new T.Vector3(p[0], p[1], p[2]);
      var mid = A.clone().add(B).multiplyScalar(0.5);
      var rod = new T.Mesh(new T.CylinderGeometry(0.075 * scale, 0.075 * scale, A.distanceTo(B), 10),
        mat(0x8A93A6, { roughness: 0.5, metalness: 0.4 }));
      rod.position.copy(mid);
      rod.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      u.add(rod);
    });
    if (labels) {
      u.add(labelSprite('O', O[0], O[1] + rO + 0.42, O[2]));
      u.add(labelSprite('H', H1[0] * 1.5, H1[1] - rH - 0.22, H1[2]));
      u.add(labelSprite('H', H2[0] * 1.5, H2[1] - rH - 0.22, H2[2]));
    }
    return u;
  }

  BUILD.waterMolecules = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.95, 0.35));
    var spots = [[-1.55, 0.05, -0.3, 0.88], [1.5, -0.2, 0.3, 0.9], [0.0, 0.72, -0.45, 0.82]];
    spots.forEach(function (p) {
      var u = waterUnit(p[3], false);
      u.position.set(p[0], p[1], p[2]);
      u.rotation.set(Math.random() * 0.5, Math.random() * 3, Math.random() * 0.5);
      g.add(u);
    });
    return g;
  };

  BUILD.waterMolecule = function () {
    var g = new T.Group();
    g.add(shadowFloor(-1.55, 0.35));
    var u = waterUnit(1.7, true);
    u.position.y = 0.05;
    g.add(u);
    return g;
  };

  BUILD.waterAtoms = atomSet({
    cr: 0.88, cc: EL.O, cLabel: 'O', lr: 0.58, lc: EL.H, lLabel: 'H',
    spots: [[1.45, 0.95, 0.25], [-1.35, 1.15, -0.25]]
  });

  BUILD.citricMolecule = citricBuild(1, false);
  BUILD.citricAtoms = citricBuild(1.18, true);

  window.__originReady = true;
})();
