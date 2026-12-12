/* ============ التكوين اليدوى (معاينة تصميم) ============ */
(function(){
  var ELS = window.ELEMENTS || [];
  var SP  = window.CHEM_SPECIES || {};
  var BANK= window.CHEM_BANK || [];
  var METALS = {alkali:1, alkaline:1, transition:1, other:1, lanthan:1, actin:1};
  var COL = {H:'#D3DFEF', C:'#93A4BD', N:'#5B8DEF', O:'#FF6B6B', F:'#8DE08D', Cl:'#4ADE80', Br:'#C98B5E', I:'#A78BFA',
             S:'#F2C14E', P:'#F59E5B', Na:'#A78BFA', K:'#A78BFA', Li:'#A78BFA', Mg:'#5EEAD4', Ca:'#5EEAD4',
             Fe:'#E4A15B', Cu:'#F0876B', Zn:'#9FB3C8', Al:'#9FB3C8', Pb:'#8E9BAE', Ag:'#CBD5E1'};
  var st = {counts:{}, picks:[], q:''};

  function el(sym){ for (var i=0;i<ELS.length;i++) if (ELS[i].sym===sym) return ELS[i]; return null; }
  function col(sym){ var e=el(sym); return COL[sym] || (e && e.cat==='noble' ? '#A78BFA' : e && e.cat==='nonmetal' ? '#2DD4BF' : '#8DA0BA'); }
  function parse(f){
    var out=[], re=/([A-Z][a-z]?)(\d*)/g, m;
    while((m=re.exec(f))){ if(!m[1]) continue; out.push({sym:m[1], n:m[2]?parseInt(m[2],10):1}); }
    return out;
  }
  function ordered(){
    var syms = Object.keys(st.counts).filter(function(s){return st.counts[s]>0;});
    var hasMetal = syms.some(function(s){ var e=el(s); return e && METALS[e.cat]; });
    syms.sort(function(a,b){
      if (hasMetal){ var ea=el(a)||{}, eb=el(b)||{}; var ma=METALS[ea.cat]?0:1, mb=METALS[eb.cat]?0:1;
        if (ma!==mb) return ma-mb; }
      var w = {C:0,H:1};
      var wa = w[a]===undefined?2:w[a], wb = w[b]===undefined?2:w[b];
      if (wa!==wb) return wa-wb;
      return a<b?-1:a>b?1:0;
    });
    return syms;
  }
  function formula(){
    var syms = ordered(); if (!syms.length) return '';
    return syms.map(function(s){ return s + (st.counts[s]>1 ? st.counts[s] : ''); }).join('');
  }
  function nameOf(f){ var r=SP[f]; return r ? {ar:r.ar, en:r.en} : null; }

  /* ---- رسم الجزئ (كرات 3D) ---- */
  function hex2rgb(h){h=h.replace('#','');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)];}
  function mix(c,t,amt){var a=hex2rgb(c),b=hex2rgb(t);return 'rgb('+a.map(function(v,i){return Math.round(v+(b[i]-v)*amt);}).join(',')+')';}
  function molSVG(f){
    var atoms=[]; parse(f).forEach(function(a){ for(var i=0;i<a.n;i++) atoms.push(a.sym); });
    if (!atoms.length) return '';
    var cx=50, cy=46, pts=[];
    if (atoms.length===1){ pts=[[cx,cy,1.1]]; }
    else if (atoms.length===2){ pts=[[cx-19,cy,1.06],[cx+19,cy,1.06]]; }
    else {
      var rest=atoms.slice(1), R=atoms.length>5?30:32;
      pts.push([cx,cy,1.08]);
      rest.forEach(function(s,i){
        var ang=-Math.PI/2 + i*(2*Math.PI/rest.length) + (rest.length===2?0.6:0);
        var far = (i%2===0) ? 0.88 : 1;
        pts.push([cx+Math.cos(ang)*R*far, cy+Math.sin(ang)*R*far*0.9, (i%2===0)?0.8:0.96]);
      });
    }
    var defs='<defs><filter id="mSh" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.6" flood-color="#000" flood-opacity=".55"/></filter>'
      +'<linearGradient id="bnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="rgba(226,238,255,.95)"/><stop offset="55%" stop-color="rgba(150,172,205,.8)"/><stop offset="100%" stop-color="rgba(96,118,152,.7)"/></linearGradient>';
    var seen={};
    pts.forEach(function(p,idx){
      var sym=atoms[idx], c=col(sym), id='g'+sym;
      if (!seen[id]){ seen[id]=1;
        defs+='<radialGradient id="'+id+'" cx="34%" cy="28%" r="72%">'
          +'<stop offset="0%" stop-color="'+mix(c,'#ffffff',.72)+'"/>'
          +'<stop offset="38%" stop-color="'+mix(c,'#ffffff',.22)+'"/>'
          +'<stop offset="78%" stop-color="'+c+'"/>'
          +'<stop offset="100%" stop-color="'+mix(c,'#05080f',.55)+'"/></radialGradient>';
      }
    });
    defs+='</defs>';
    var s='<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">'+defs;
    /* ظل أرضى */
    s+='<ellipse cx="50" cy="86" rx="26" ry="4.6" fill="rgba(0,0,0,.45)"/>';
    /* روابط */
    for (var i=1;i<pts.length;i++){
      var w = 3.2*Math.min(pts[0][2],pts[i][2]);
      s+='<line x1="'+pts[0][0].toFixed(1)+'" y1="'+pts[0][1].toFixed(1)+'" x2="'+pts[i][0].toFixed(1)+'" y2="'+pts[i][1].toFixed(1)+'" stroke="rgba(6,10,18,.6)" stroke-width="'+(w+1.5).toFixed(1)+'" stroke-linecap="round"/>';
      s+='<line x1="'+pts[0][0].toFixed(1)+'" y1="'+pts[0][1].toFixed(1)+'" x2="'+pts[i][0].toFixed(1)+'" y2="'+pts[i][1].toFixed(1)+'" stroke="url(#bnd)" stroke-width="'+w.toFixed(1)+'" stroke-linecap="round"/>';
    }
    /* الذرات */
    pts.forEach(function(p,idx){
      var r=(idx===0?13.4:9.2)*p[2], sym=atoms[idx];
      s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+r.toFixed(1)+'" fill="url(#g'+sym+')" filter="url(#mSh)"/>';
      s+='<ellipse cx="'+(p[0]-r*0.3).toFixed(1)+'" cy="'+(p[1]-r*0.38).toFixed(1)+'" rx="'+(r*0.34).toFixed(1)+'" ry="'+(r*0.24).toFixed(1)+'" fill="#fff" opacity=".5"/>';
      if (r>8.5) s+='<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+3.1).toFixed(1)+'" text-anchor="middle" font-family="Cairo,sans-serif" font-size="9" font-weight="700" fill="#0B1322" opacity=".92">'+sym+'</text>';
    });
    return s+'</svg>';
  }

  /* ---- الجدول الدورى ---- */
  function ptHTML(){
    var rows=7, cols=18, cell={};
    ELS.forEach(function(e){ if(e.x&&e.y&&e.y<=7) cell[e.y+'-'+e.x]=e; });
    var h='';
    for (var y=1;y<=rows;y++){
      for (var x=1;x<=cols;x++){
        var e=cell[y+'-'+x];
        if (!e){ h+='<div class="ptSpacer"></div>'; continue; }
        var on = st.counts[e.sym]>0;
        var hit = st.q && (e.sym.toLowerCase().indexOf(st.q.toLowerCase())===0 || e.ar.indexOf(st.q)>=0 || e.en.toLowerCase().indexOf(st.q.toLowerCase())===0);
        h+='<button type="button" class="ptCell '+e.cat+(on?' has':'')+'" data-sym="'+e.sym+'" style="'+(st.q&&!hit?'opacity:.25':'')+'">'+e.sym+(on?'<span class="cnt">'+st.counts[e.sym]+'</span>':'')+'</button>';
      }
    }
    return '<div class="ptWrap"><div class="ptGrid">'+h+'</div></div>';
  }

  function asmHTML(){
    var f=formula(), nm=nameOf(f), syms=ordered();
    var body='';
    if (!f){
      body='<div class="asmEmpty">اضغط على العناصر اللي فوق عشان تبدأ تركيب الجزيء.<br>العدد اللي جنب العنصر هو عدد الذرات.</div>';
    } else {
      var rows = syms.map(function(s){
        var e=el(s)||{};
        return '<span class="atomChip"><i class="atomDot" style="background:'+col(s)+'"></i>'+e.ar+' <b>'+st.counts[s]+'</b></span>';
      }).join('');
      var desc = syms.map(function(s){ var e=el(s)||{}; return st.counts[s]+' '+(e.ar||s); }).join(' و');
      body='<div class="asmTop">'
        +'<div class="asmInfo">'
          +'<div class="asmForm">'+f.replace(/(\d+)/g,'<sub>$1</sub>')+'</div>'
          +'<div class="asmAr">'+(nm?nm.ar:'المركب ده مش في المكتبة')+'</div>'
          +'<div class="asmEn">'+(nm?nm.en:'—')+'</div>'
          +'<div class="asmDesc">'+desc+'</div>'
        +'</div>'
        +'<div class="asmMol">'+(nm?'<i class="spk s1"></i><i class="spk s2"></i><i class="spk s3"></i><i class="spk s4"></i><i class="spk s5"></i><i class="spk s6"></i>':'')+molSVG(f)+'</div></div>'
        +'<div class="atomRows">'+rows+'</div>'
        +(nm ? '<div class="okBar"><span class="okIco">✓</span>تم تركيب جزيء '+nm.ar+' بنجاح!</div><div class="prog"><i style="width:'+Math.min(100,30+syms.length*18)+'%"></i></div>' : '');
    }
    var chips = st.picks.length ? '<div class="pickedRow">'+st.picks.map(function(p,i){return '<span class="pickChip">'+(i+1)+'. '+p+'</span>';}).join('')+'</div>' : '';
    return '<div class="asm">'+body+'</div>'+chips
      +'<div class="asmBtns">'
        +'<button type="button" class="btnGhost" id="mClear">مسح الكل</button>'
        +'<button type="button" class="btnMain" id="mNext" '+(f?'':'disabled')+'>'+(st.picks.length?'أضف المتفاعل التانى (التالي)':'أضف إلى المعادلة (التالي)')+'</button>'
      +'</div>';
  }

  function render(){
    var sh=document.getElementById('mSheet');
    sh.innerHTML =
      '<div class="mtabs"><button type="button" class="mtab'+(st.tab==='manual'?' on':'')+'" data-tab="manual">يدوى</button>'
      +'<button type="button" class="mtab'+(st.tab==='auto'?' on':'')+'" data-tab="auto">أوتوماتيك</button></div>'
      +(st.tab==='auto'
        ? '<div class="asmEmpty">الوضع الأوتوماتيك زى ما هو: تكتب المتفاعلات بالعربي أو بالصيغة وهنجيب المعادلة.</div>'
        : '<div class="mSearch"><input type="text" id="mQ" placeholder="ابحث عن عنصر… (C / كربون / Carbon)" value="'+st.q+'"></div>'
          + ptHTML() + asmHTML());
    var q=document.getElementById('mQ');
    if (q) q.addEventListener('input', function(){ st.q=this.value.trim(); render(); document.getElementById('mQ').focus(); });
    sh.querySelectorAll('.mtab').forEach(function(b){ b.addEventListener('click', function(){ st.tab=b.getAttribute('data-tab'); render(); }); });
    sh.querySelectorAll('.ptCell').forEach(function(b){ b.addEventListener('click', function(){
      var s=b.getAttribute('data-sym'); st.counts[s]=(st.counts[s]||0)+1; render(); }); });
    var cl=document.getElementById('mClear'); if (cl) cl.addEventListener('click', function(){ st.counts={}; st.picks=[]; render(); });
    var nx=document.getElementById('mNext'); if (nx) nx.addEventListener('click', function(){
      var f=formula(); if(!f) return;
      if (!nameOf(f)){ return; }
      st.picks.push(f); st.counts={}; render();
      if (st.picks.length===2) showEq();
    });
  }

  function showEq(){
    var a=st.picks[0], b=st.picks[1], hit=null;
    for (var i=0;i<BANK.length;i++){
      var r=BANK[i].r||[];
      if (r.length===2 && ((r[0]===a&&r[1]===b)||(r[0]===b&&r[1]===a))){ hit=BANK[i]; break; }
    }
    var box=document.createElement('div');
    box.className='asm';
    box.style.marginTop='calc(10 * var(--p))';
    box.innerHTML = hit
      ? '<div class="asmEmpty" style="color:var(--txt)">المعادلة اتكوّنت:</div><div class="asmForm" style="text-align:center;direction:ltr;font-size:calc(19 * var(--p))">'
        + a.replace(/(\d+)/g,'<sub>$1</sub>')+' + '+b.replace(/(\d+)/g,'<sub>$1</sub>')+' &rarr; '
        + (hit.p||[]).map(function(x){return x.replace(/(\d+)/g,'<sub>$1</sub>');}).join(' + ')+'</div>'
        +'<div class="asmAr" style="text-align:center;margin-top:calc(6 * var(--p));color:var(--muted)">النواتج ثابتة ومتوازنة — وزّن المتفاعلات بس</div>'
      : '<div class="asmEmpty">مفيش تفاعل محفوظ بين <b dir="ltr">'+a+'</b> و<b dir="ltr">'+b+'</b>.</div>';
    document.getElementById('mSheet').appendChild(box);
  }

  render();
})();
