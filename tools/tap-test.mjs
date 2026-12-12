// اختبار دوس حقيقى (لمس) على مقاس تليفون 390x844 عبر Chrome DevTools Protocol
// التشغيل:  node tools/tap-test.mjs [outDir]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';

const PORT = 9333;
const CHROME = '/usr/bin/google-chrome';
const OUT = process.argv[2] || '/tmp/shots';
const URL = process.argv[3] || 'file:///downloads/chemistry-app/index.html';
const VW = Number(process.env.VW || 390);
const VH = Number(process.env.VH || 844);
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (path) => new Promise((res, rej) => {
  http.get({ host: '127.0.0.1', port: PORT, path }, (r) => {
    let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(d));
  }).on('error', rej);
});

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=/tmp/chrome-tap-profile', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--font-render-hinting=none',
  'about:blank'
], { stdio: 'ignore' });

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
  if (!ok) failures++;
}

try {
  let ver;
  for (let i = 0; i < 80; i++) {
    try { ver = JSON.parse(await get('/json/version')); break; } catch { await sleep(200); }
  }
  if (!ver) throw new Error('chrome did not start');

  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      errors.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const msg = { id: ++id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    pending.set(msg.id, { resolve, reject });
    ws.send(JSON.stringify(msg));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const P = (m, p) => send(m, p, sessionId);

  await P('Page.enable'); await P('Runtime.enable'); await P('Log.enable');
  await P('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 2, mobile: true });
  await P('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await P('Page.navigate', { url: URL });

  const ev = async (expr) => {
    const r = await P('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const waitFor = async (expr, ms = 8000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { if (await ev(expr)) return true; await sleep(120); }
    return false;
  };
  const shot = async (name) => {
    const { data } = await P('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
    console.log('   shot:', name);
  };
  const tap = async (x, y, settle = 420) => {
    await P('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, radiusX: 6, radiusY: 6, force: 1 }] });
    await sleep(45);
    await P('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(settle);
  };
  const rectOf = (sel) => ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});if(!el)return null;const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,top:r.top};})()`);
  const tapScrim = async (settle = 600) => {
    const top = await ev('document.querySelector("#sheetWrap").hidden ? -1 : document.querySelector("#sheet").getBoundingClientRect().top');
    await tap(VW / 2, Math.max(6, top - 10), settle);
  };
  const tapSel = async (sel, settle) => {
    const r = await rectOf(sel);
    if (!r) throw new Error('no element ' + sel);
    await tap(r.x, r.y, settle);
    return r;
  };

  check('page loaded', await waitFor('document.readyState==="complete" && !!document.querySelector(".el")'));
  await ev('document.fonts.ready.then(()=>1)');
  await sleep(500);

  check('welcome is the first screen', await ev('document.querySelector("#s-welcome").classList.contains("active") && location.hash==="#/welcome"'));
  const brand = await ev('(()=>{const t=document.querySelector(".wTitle");const cs=getComputedStyle(t);return {text:t.textContent.trim(),dir:cs.direction,bidi:cs.unicodeBidi,font:cs.fontFamily,title:document.title,tag:document.querySelector(".wSub").textContent};})()');
  check('wordmark is Chem Tips, LTR-isolated, tagline kept',
    brand.text === 'Chem Tips' && brand.dir === 'ltr' && brand.bidi === 'isolate' && /^Chem Tips/.test(brand.title) && brand.tag === 'مفاهيم الكيمياء بأبسط شكل', JSON.stringify(brand));
  const logo = await ev("(()=>{const i=document.querySelector('.wLogo');const r=i.getBoundingClientRect();return {loaded:i.complete&&i.naturalWidth>0,w:Math.round(r.width),h:Math.round(r.height),alt:i.getAttribute('alt')};})()");
  check('welcome shows the cut-out logo above the wordmark', logo.loaded && logo.w > 80 && logo.h > 80 && logo.alt === 'Chem Tips', JSON.stringify(logo));

  const foot = await ev('(()=>{const f=document.querySelector(".wFoot");const w=document.querySelector("#s-welcome").innerText;return {el:!!f,text:/118/.test(w)};})()');
  check('no «118 عنصر · تفاعلى» line under the CTA', !foot.el && !foot.text, JSON.stringify(foot));

  const arFonts = await ev(`(()=>{
    const sub=getComputedStyle(document.querySelector('.wSub'));
    const cta=getComputedStyle(document.querySelector('#startBtn'));
    const title=getComputedStyle(document.querySelector('.wTitle'));
    return {
      subFam:sub.fontFamily, subW:sub.fontWeight, subSize:sub.fontSize, subLh:sub.lineHeight,
      ctaFam:cta.fontFamily, ctaW:cta.fontWeight, ctaSize:cta.fontSize,
      titleFam:title.fontFamily,
      cairo600:document.fonts.check('600 13px Cairo'),
      cairo700:document.fonts.check('700 15px Cairo'),
      loaded:[...document.fonts].filter(f=>/Cairo/.test(f.family)).map(f=>f.family+' '+f.weight+' '+f.status)
    };})()`);
  check('tagline + CTA use Cairo (loaded), wordmark stays Outfit',
    /^Cairo/.test(arFonts.subFam) && /^Cairo/.test(arFonts.ctaFam) && /^Outfit/.test(arFonts.titleFam) &&
    arFonts.cairo600 && arFonts.cairo700 && arFonts.subW === '600' && arFonts.ctaW === '700', JSON.stringify(arFonts));

  const ring = await ev(`(()=>{
    const rs=[...document.querySelectorAll('#s-welcome .wRing')];
    if(rs.length!==1) return {count:rs.length};
    const ring=rs[0].getBoundingClientRect(), lg=document.querySelector('.wLogo').getBoundingClientRect();
    return {count:1,
      dx:+(Math.abs((ring.left+ring.width/2)-(lg.left+lg.width/2))).toFixed(2),
      dy:+(Math.abs((ring.top+ring.height/2)-(lg.top+lg.height/2))).toFixed(2),
      ringD:Math.round(ring.width), logoW:Math.round(lg.width), logoH:Math.round(lg.height)};})()`);
  check('one ring, centred on the logo box, starting at the logo size',
    ring.count === 1 && ring.dx <= 2 && ring.dy <= 2 && ring.ringD >= Math.max(ring.logoW, ring.logoH) * 0.9, JSON.stringify(ring));
  const homeBrand = await ev('(()=>{const a=document.querySelector("#s-home .appName");return {t:a.textContent.trim(),dir:getComputedStyle(a).direction};})()');
  check('home header brand is Chem Tips', homeBrand.t === 'Chem Tips' && homeBrand.dir === 'ltr', JSON.stringify(homeBrand));
  const homeMark = await ev(`(()=>{const i=document.querySelector('#s-home .brand img');if(!i)return {img:false};
    const r=i.getBoundingClientRect();
    return {img:true,src:i.getAttribute('src'),w:Math.round(r.width),h:Math.round(r.height),
      loaded:i.complete&&i.naturalWidth>0,leftoverMark:!!document.querySelector('#s-home .brand .mark'),};})()`);
  check('home header icon is the logo mark',
    homeMark.img && /logo-mark(-tight)?\.png$/.test(homeMark.src) && homeMark.loaded && homeMark.w >= 18 && homeMark.h >= 18 && !homeMark.leftoverMark, JSON.stringify(homeMark));
  const tblMark = await ev(`(()=>{const i=document.querySelector('#s-table .brand img');if(!i)return {img:false};
    const r=i.getBoundingClientRect();
    return {img:true,src:i.getAttribute('src'),h:Math.round(r.height),
      loaded:i.complete&&i.naturalWidth>0,leftoverMark:!!document.querySelector('#s-table .brand .mark')};})()`);
  check('table header icon is the periodic-table icon',
    tblMark.img && /periodic-table\.png$/.test(tblMark.src) && tblMark.loaded && tblMark.h >= 20 && !tblMark.leftoverMark, JSON.stringify(tblMark));
  await shot('01-welcome');

  await tapSel('#startBtn', 600);
  check('CTA opens home', await ev('location.hash==="#/home" && document.querySelector("#s-home").classList.contains("active")'), await ev('location.hash'));
  await sleep(350);
  await shot('02-home');

  const cardsInfo = await ev('[...document.querySelectorAll(".card")].map(c=>({on:c.classList.contains("on"),name:c.querySelector(".cardName").textContent}))');
  check('home has 3 stacked cards, first active', cardsInfo.length === 3 && cardsInfo[0].on && !cardsInfo[1].on && !cardsInfo[2].on, JSON.stringify(cardsInfo));
  const cardGeo = await ev(`[...document.querySelectorAll('.card')].map(c=>{const r=c.getBoundingClientRect();
    const t=c.querySelector('.thumb').getBoundingClientRect();const x=c.querySelector('.cardTxt').getBoundingClientRect();
    return {h:Math.round(r.height),thumbBottomLeft: (r.left+t.left+r.width-t.width-r.left) >= 0 && (t.left-r.left) < 30 && (r.bottom-t.bottom) < 26,
      thumbLeft:Math.round(t.left-r.left), thumbBottom:Math.round(r.bottom-t.bottom), textRight:Math.round(r.right-x.right)};})`);
  check('home cards are taller and the icon sits bottom-left of the card',
    cardGeo.length===3 && cardGeo.every(g=>g.h>=86 && g.thumbLeft<30 && g.thumbBottom<26 && g.textRight<30 && g.h-Math.min(...cardGeo.map(z=>z.h))<=2), JSON.stringify(cardGeo));
  check('second card is «لعبة وزن المعادلات» and stays locked', cardsInfo[1].name === 'لعبة وزن المعادلات' && !cardsInfo[1].on, cardsInfo[1].name);

  await tapSel('.card.on', 700);
  check('first card opens the periodic table', await ev('location.hash==="#/table" && document.querySelector("#s-table").classList.contains("active")'), await ev('location.hash'));
  await sleep(400);
  await shot('03-table');

  const cells = await ev('document.querySelectorAll(".el[data-n]").length');
  check('118 element cells rendered', cells === 118, 'cells=' + cells);
  const geom = await ev('(()=>{const g=getComputedStyle(document.querySelector("#ptable"));return {cols:g.gridTemplateColumns.split(" ").length, cell:getComputedStyle(document.querySelector("#ptable")).getPropertyValue("--cell"), dir:g.direction};})()');
  check('grid is 18 columns, RTL (group 1 on the right)', geom.cols === 18 && geom.dir === 'rtl', JSON.stringify(geom));
  const hPos = await rectOf('.el[data-n="1"]');
  const hePos = await rectOf('.el[data-n="2"]');
  check('H sits right of He (RTL table)', hPos.x > hePos.x, `H.x=${hPos.x.toFixed(0)} He.x=${hePos.x.toFixed(0)}`);

  // tap sodium cell
  let naRect;
  if (process.env.MID) {
    naRect = await rectOf('.el[data-n="11"]');
    await P('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: naRect.x, y: naRect.y }] });
    await sleep(45);
    await P('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(90); await shot('04a-grow-90ms');
    await sleep(120); await shot('04b-grow-210ms');
    await sleep(160); await shot('04c-grow-370ms');
    await sleep(500);
  } else {
    naRect = await tapSel('.el[data-n="11"]', 900);
  }
  check('tap on Na opens its card', await ev('location.hash==="#/table/11" && !document.querySelector("#sheetWrap").hidden'), await ev('location.hash'));
  const sheetText = await ev('document.querySelector("#sheetInner").innerText');
  check('card shows Arabic name + shells', /صوديوم/.test(sheetText) && /K 2 · L 8 · M 1/.test(sheetText), sheetText.split('\n').slice(0, 4).join(' | '));
  const sheetGeom = await ev('(()=>{const r=document.querySelector("#sheet").getBoundingClientRect();return {top:r.top,w:r.width,h:r.height};})()');
  check('card covers the lower part of the screen', sheetGeom.w >= VW - 1 && sheetGeom.top > 20, JSON.stringify(sheetGeom));
  const scrimY = Math.max(8, sheetGeom.top - 12);
  await shot('04-card-na');

  // electron distribution
  await tapSel('#orbBtn', 1500);
  check('tapping the shells row opens electron view', await ev('location.hash==="#/table/11/e" && document.querySelector("#s-elec").classList.contains("active")'), await ev('location.hash'));
  const chips = await ev('[...document.querySelectorAll(".sh")].map(c=>c.textContent)');
  check('shell chips are K/L/M for sodium', JSON.stringify(chips) === JSON.stringify(['K2', 'L8', 'M1']), JSON.stringify(chips));
  await shot('05-electrons-filling');
  await sleep(2200);
  const filled = await ev('document.querySelectorAll(".edot.electron").length');
  check('all 11 electrons appeared', filled === 11, 'visible=' + filled);
  const doneChips = await ev('document.querySelectorAll(".sh.done").length');
  check('all shell chips ended as done', doneChips === 3, 'done=' + doneChips);
  await shot('06-electrons-done');

  // replay
  await tap(195, 300, 900);
  const replayVisible = await ev('document.querySelectorAll(".edot.electron").length');
  check('tap replays the fill from the start', replayVisible < 11, 'visible=' + replayVisible);

  await tapSel('#elecClose', 500);
  check('close returns to the element card', await ev('location.hash==="#/table/11" && !document.querySelector("#sheetWrap").hidden'), await ev('location.hash'));
  await tapScrim(600); // scrim
  check('scrim closes the card', await ev('location.hash==="#/table" && document.querySelector("#sheetWrap").hidden'), await ev('location.hash'));
  await sleep(300);
  await shot('07-table-after-close');

  // search
  await tapSel('#q', 300);
  await P('Input.insertText', { text: 'ذهب' });
  await sleep(500);
  const dimAfterSearch = await ev('document.querySelectorAll(".el.dim").length');
  const goldShown = await ev('!document.querySelector(".el[data-n=\\"79\\"]").classList.contains("dim")');
  check('search by Arabic name filters the table', dimAfterSearch === 117 && goldShown, `dim=${dimAfterSearch} goldVisible=${goldShown}`);
  await shot('08-search');
  await tapSel('#clearQ', 400);
  check('clearing search restores all cells', (await ev('document.querySelectorAll(".el.dim").length')) === 0);

  // category chip
  const chipIdx = await ev('[...document.querySelectorAll(".chip")].findIndex(c=>c.textContent==="غازات نبيلة")');
  await ev(`document.querySelectorAll(".chip")[${chipIdx}].scrollIntoView({inline:"center",block:"nearest"})`);
  await sleep(350);
  await tapSel(`.chip:nth-child(${chipIdx + 1})`, 600);
  const nobleDim = await ev('document.querySelectorAll(".el.dim").length');
  check('category chip filters to noble gases', nobleDim === 118 - 7, 'dim=' + nobleDim);
  await shot('09-chip-filter');
  await tapSel('.chip:nth-child(1)', 400);

  // heavy element
  await tapSel('.el[data-n="118"]', 900);
  check('Og card opens', await ev('location.hash==="#/table/118"'), await ev('location.hash'));
  await tapSel('#orbBtn', 1400);
  await sleep(2600);
  const ogFilled = await ev('document.querySelectorAll(".edot.electron").length');
  check('Og fills all 118 electrons', ogFilled === 118, 'visible=' + ogFilled);
  await shot('10-og-electrons');
  await tapSel('#elecClose', 400);
  await tapScrim(600);

  // hydrogen (single shell)
  await tapSel('.el[data-n="1"]', 900);
  await tapSel('#orbBtn', 1400);
  await sleep(900);
  check('H has one shell with 2 electrons', (await ev('document.querySelectorAll(".sh").length')) === 1 && (await ev('document.querySelectorAll(".edot.electron").length')) === 1, '');
  await shot('11-hydrogen');
  await tapSel('#elecClose', 400);
  await tapScrim(600);

  // back home + locked card
  await tapSel('#backHome', 700);
  check('back returns home', await ev('location.hash==="#/home"'), await ev('location.hash'));
  await tapSel('.card.off', 500);
  const toastOn = await ev('document.querySelector("#toast").classList.contains("on") && document.querySelector("#toast").textContent');
  check('locked card shows a قريبًا toast', !!toastOn, String(toastOn));
  await shot('12-locked-toast');

  // no page errors
  check('no JS errors / failed resources', errors.length === 0, errors.slice(0, 4).join(' || '));

  // phone-size screenshot of the table at the end
  await tapSel('.card.on', 700);
  await sleep(500);
  await shot('13-table-final');

  // electrons keep orbiting after they fill (Ge = 4 shells)
  await tapSel('.el[data-n="32"]', 900);
  await tapSel('#orbBtn', 1600);
  await sleep(3000);
  const spinInfo = await ev('[...document.querySelectorAll(".orbit")].map(g=>getComputedStyle(g).animationName)');
  check('every filled shell spins, alternating direction',
    JSON.stringify(spinInfo) === JSON.stringify(['spinCW', 'spinCCW', 'spinCW', 'spinCCW']), JSON.stringify(spinInfo));
  const dotPos = () => ev('(()=>{const d=document.querySelectorAll(".orbit")[0].querySelector("circle");const r=d.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()');
  const nucPos = () => ev('(()=>{const t=document.querySelector("#atomSvg text");const r=t.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()');
  const p1 = await dotPos(); const n1 = await nucPos();
  await shot('15-orbit-a');
  await sleep(1000);
  const p2 = await dotPos(); const n2 = await nucPos();
  await shot('16-orbit-b');
  const moved = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const nucMoved = Math.hypot(n2[0] - n1[0], n2[1] - n1[1]);
  check('an electron is in a different place a second later', moved > 3, 'moved ' + moved.toFixed(1) + 'px');
  check('nucleus (and its label) stays fixed', nucMoved < 0.6, 'moved ' + nucMoved.toFixed(2) + 'px');
  await tapSel('#elecClose', 500);
  check('closing the electron screen returns to the card', await ev('location.hash==="#/table/32" && !document.querySelector("#sheetWrap").hidden'), await ev('location.hash'));
  await tapScrim(600);
  check('tap on the card still closes while electrons spin', await ev('document.querySelector("#sheetWrap").hidden'), await ev('location.hash'));

  const dailyName = await ev('document.querySelector("#dailyCard .dName").textContent');
  await tapSel('#dailyCard', 900);
  const dailyHash = await ev('location.hash');
  check('element-of-the-day card opens that element', /^#\/table\/\d+$/.test(dailyHash) && !(await ev('document.querySelector("#sheetWrap").hidden')), dailyName + ' -> ' + dailyHash);
  await shot('14-daily-card');
  await tapScrim(500);

  const overflow = await ev('document.documentElement.scrollWidth <= window.innerWidth + 1 && document.body.scrollWidth <= window.innerWidth + 1');
  check('no horizontal overflow', overflow, await ev('document.documentElement.scrollWidth + " vs " + window.innerWidth'));

  console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
} catch (e) {
  console.error('ERROR', e);
  failures++;
} finally {
  chrome.kill('SIGKILL');
  process.exit(failures ? 1 : 0);
}
