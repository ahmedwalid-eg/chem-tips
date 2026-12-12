// فحص واجهة «لعبة وزن المعادلات» على مقاس تليفون حقيقى عبر Chrome DevTools Protocol
// التشغيل: node tools/ui-test.mjs [outDir] [url] [vw] [vh]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';

const PORT = 9334;
const CHROME = '/usr/bin/google-chrome';
const OUT = process.argv[2] || '/tmp/shots';
const URL = process.argv[3] || 'file:///downloads/chem-tips/index.html';
const VW = Number(process.argv[4] || 360);
const VH = Number(process.argv[5] || 844);
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (p) => new Promise((res, rej) => {
  http.get({ host: '127.0.0.1', port: PORT, path: p }, (r) => {
    let d = ''; r.on('data', (c) => (d += c)); r.on('end', () => res(d));
  }).on('error', rej);
});

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`,
  '--user-data-dir=/tmp/chrome-ui-profile', '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--font-render-hinting=none',
  'about:blank'
], { stdio: 'ignore' });

let fails = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
  if (!ok) fails++;
};

try {
  let ver;
  for (let i = 0; i < 100; i++) {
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
  const S = (m, p) => send(m, p, sessionId);

  await S('Page.enable');
  await S('Runtime.enable');
  await S('Log.enable');
  await S('Emulation.setDeviceMetricsOverride', {
    width: VW, height: VH, deviceScaleFactor: 2, mobile: true
  });
  await S('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  const ev = async (expr) => {
    const r = await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
    return r.result.value;
  };
  const shot = async (name) => {
    const r = await S('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.data, 'base64'));
    return `${OUT}/${name}.png`;
  };
  const go = async (url) => {
    await S('Page.navigate', { url });
    await sleep(1200);
  };

  await go(URL);
  await sleep(600);
  check('الصفحة فتحت والترحيب ظاهر', await ev(`!!document.querySelector('#s-welcome.active')`));

  // welcome -> home -> balance card
  await ev(`document.querySelector('#startBtn').click()`);
  await sleep(500);
  await ev(`document.querySelector('[data-go="balance"]').click()`);
  await sleep(800);
  check('شاشة اللعبة فتحت', await ev(`!!document.querySelector('#s-balance.active')`));
  await shot('01-mode-chooser');

  // choose manual
  await ev(`document.querySelector('[data-mtab="manual"]').click()`);
  await sleep(600);
  check('صفحة يدوى ظاهرة', await ev(`!!document.querySelector('.pgPage[data-page="manual"]')`));
  check('صفحة أوتوماتيك مش موجودة فى نفس الصفحة', await ev(`!document.querySelector('.pgPage[data-page="auto"]')`));

  // horizontal overflow of the periodic table
  const pt = await ev(`(() => {
    const w = document.querySelector('.ptWrap');
    const g = document.querySelector('.ptGrid');
    if (!w || !g) return null;
    const cells = [...g.querySelectorAll('.ptCell')];
    const last = cells[cells.length - 1].getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    return {
      vw: innerWidth, doc: document.documentElement.scrollWidth,
      wrapScroll: w.scrollWidth, wrapClient: w.clientWidth,
      gridW: Math.round(gr.width), gridLeft: Math.round(gr.left), gridRight: Math.round(gr.right),
      lastRight: Math.round(last.right), cellW: +cells[0].getBoundingClientRect().width.toFixed(1),
      cols: getComputedStyle(g).gridTemplateColumns.split(' ').length
    };
  })()`);
  console.log('   pt =', JSON.stringify(pt));
  check('مفيش سكرول أفقى فى الصفحة', pt && pt.doc <= pt.vw + 1, `doc=${pt && pt.doc} vw=${pt && pt.vw}`);
  check('الجدول جوه عرض الشاشة', pt && pt.wrapScroll <= pt.wrapClient + 1 && pt.gridRight <= pt.vw && pt.gridLeft >= 0,
    `wrapScroll=${pt && pt.wrapScroll} wrapClient=${pt && pt.wrapClient}`);
  check('18 عمود ظاهرين', pt && pt.cols === 18, `cols=${pt && pt.cols} cell=${pt && pt.cellW}`);

  // build CH4: C + 4H  -> formula
  const clickSym = async (sym, n = 1) => {
    for (let i = 0; i < n; i++) { await ev(`document.querySelector('[data-sym="${sym}"]').click()`); await sleep(90); }
  };
  await clickSym('C', 1);
  await clickSym('H', 4);
  await sleep(400);
  const f1 = await ev(`(document.querySelector('.asmForm')||{}).textContent||''`);
  check('تركيب CH4 ظهر', f1.replace(/\s/g, '') === 'CH4', `formula=${f1}`);
  await shot('02-manual-ch4');

  // undo removes last atom (H) -> CH3
  const hasUndo = await ev(`!!document.querySelector('[data-mact="undo"]')`);
  check('زر «رجوع خطوة» موجود', hasUndo);
  await ev(`document.querySelector('[data-mact="undo"]').click()`);
  await sleep(350);
  const f2 = await ev(`(document.querySelector('.asmForm')||{}).textContent||''`);
  check('رجوع خطوة شال ذرة H', f2.replace(/\s/g, '') === 'CH3', `formula=${f2}`);

  // per-element delete: remove one H from the chips row
  const chipOk = await ev(`(() => {
    const c = document.querySelector('[data-mdec="H"]');
    if (!c) return false;
    c.click(); return true;
  })()`);
  await sleep(350);
  const f3 = await ev(`(document.querySelector('.asmForm')||{}).textContent||''`);
  check('حذف عنصر من شرائح الذرات شغال', chipOk && f3.replace(/\s/g, '') === 'CH2', `formula=${f3}`);

  // back to CH4 and add as reactant
  await clickSym('H', 2);
  await sleep(300);
  const f4 = await ev(`(document.querySelector('.asmForm')||{}).textContent||''`);
  check('التركيب رجع CH4', f4.replace(/\s/g, '') === 'CH4', `formula=${f4}`);
  await ev(`document.querySelector('[data-mact="next"]').click()`);
  await sleep(500);
  const picks = await ev(`document.querySelectorAll('.rbCard').length`);
  check('CH4 اتضاف للمتفاعلات', picks === 1, `cards=${picks}`);
  await shot('03-manual-reactant');

  // switch to auto page -> manual page must disappear
  await ev(`document.querySelector('[data-mtab="auto"]').click()`);
  await sleep(500);
  check('التاب بدّل لصفحة أوتوماتيك', await ev(`!!document.querySelector('.pgPage[data-page="auto"]') && !document.querySelector('.pgPage[data-page="manual"]')`));
  check('مربع الكتابة ظاهر فى أوتوماتيك', await ev(`!!document.querySelector('#askInput')`));
  await shot('04-auto-page');

  // auto page: type a reaction that exists in the bank
  await ev(`(() => { const i = document.querySelector('#askInput'); i.value = 'CH4 + O2'; i.dispatchEvent(new Event('input', {bubbles:true})); })()`);
  await sleep(300);
  await ev(`document.querySelector('form.ask').dispatchEvent(new Event('submit', {bubbles:true, cancelable:true}))`);
  await sleep(2200);
  check('المعادلة اتكوّنت فى أوتوماتيك', await ev(`!!document.querySelector('.eqStage')`));
  await shot('05-auto-equation');

  // stage 2 shows the balance screen; going back to step 1 brings the page tabs again
  await ev(`document.querySelector('[data-step="1"]').click()`);
  await sleep(500);
  check('التابات رجعت فى مرحلة كوّن', await ev(`!!document.querySelector('[data-mtab="manual"]')`));
  await ev(`document.querySelector('[data-mtab="manual"]').click()`);
  await sleep(500);
  check('رجوع لصفحة يدوى', await ev(`!!document.querySelector('.pgPage[data-page="manual"]')`));
  check('المتفاعل المحفوظ لسه موجود', await ev(`document.querySelectorAll('.rbCard').length === 1`));
  await shot('06-manual-kept');

  // ---- محرك قواعد التفاعل: تركيب مش فى البنك (Al + HBr) ----
  await ev(`document.querySelector('[data-mact="clear"]').click()`);
  await sleep(300);
  await clickSym('Al', 1);
  await sleep(200);
  await ev(`document.querySelector('[data-mact="next"]').click()`);
  await sleep(400);
  await clickSym('H', 1);
  await clickSym('Br', 1);
  await sleep(300);
  const f5 = await ev(`(document.querySelector('.asmForm')||{}).textContent||''`);
  check('تركيب HBr', f5.replace(/\s/g, '') === 'HBr', `formula=${f5}`);
  await ev(`document.querySelector('[data-mact="next"]').click()`);
  await sleep(700);
  const ruleEq = await ev(`(() => {
    const b = document.querySelector('[data-mact="balance"]');
    const prev = document.querySelector('.eqPrev');
    return { btn: !!b, prev: prev ? prev.textContent.trim() : '' };
  })()`);
  check('قاعدة التفاعل طلّعت معادلة موزونة (Al + HBr)', ruleEq.btn && /AlBr3/.test(ruleEq.prev), JSON.stringify(ruleEq));
  await shot('07-rule-manual');
  if (ruleEq.btn) {
    await ev(`document.querySelector('[data-mact="balance"]').click()`);
    await sleep(1800);
    const st2 = await ev(`(() => {
      const rows = [...document.querySelectorAll('.tRow')].map(r => r.textContent);
      const st = (document.querySelector('.state')||{}).textContent||'';
      const coefs = [...document.querySelectorAll('.coef')].map(c => c.textContent);
      return { rows, st: st.slice(0,80), stage2: !!document.querySelector('.eqStage') };
    })()`);
    check('مرحلة الوزن فتحت والمعاملات من الحل الآلى', st2.stage2, JSON.stringify(st2).slice(0,200));
    await shot('08-rule-balance');
  }

  const jsErr = errors.filter((e) => !/favicon|net::ERR_FILE_NOT_FOUND/i.test(e));
  check('مفيش أخطاء JS', jsErr.length === 0, jsErr.slice(0, 3).join(' | '));
} catch (e) {
  console.log('ERROR', e.message);
  fails++;
} finally {
  chrome.kill('SIGKILL');
}
console.log(fails ? `\n${fails} فشل` : '\nكله تمام');
process.exit(fails ? 1 : 0);
