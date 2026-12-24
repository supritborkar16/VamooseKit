import '@fontsource-variable/instrument-sans'; import '@fontsource-variable/public-sans'; import '@fontsource-variable/figtree';
import './style.css';
import { logos, mark, solidBlocks } from './logos.js';
import shot from '../../docs/choose.png';

const REPO = 'https://github.com/supritborkar16/VamooseKit', ZIP = REPO + '/archive/refs/heads/main.zip';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search), pair = { 1: 'c', 2: 'd', 3: 'e', 4: 'b', 5: 'a' };
let o = q.get('o') ?? '1', l = q.get('l') ?? pair[o] ?? 'a', stop = () => {};
const names = ['a', 'b', 'c', 'd', 'e'];
const files = ['Documents\\thesis.docx', 'Pictures\\beach 041.jpg', 'Desktop\\budget.xlsx', 'Notes\\chemistry.md', 'Documents\\cv 2026.pdf', 'Pictures\\mum birthday.jpg', 'Downloads\\ticket.pdf', 'Documents\\letter home.docx', 'Pictures\\Lisbon\\tram.jpg', 'Desktop\\to do.txt', 'Documents\\lease.pdf', 'Notes\\recipes.md', 'Pictures\\graduation.jpg', 'Documents\\taxes 2025.pdf', 'Anki\\collection.anki2', 'Minecraft\\worlds\\home', 'Pictures\\dog.jpg', 'Documents\\novel draft.docx', 'Desktop\\logo.svg', 'Notes\\ideas.md'];

const top = (a, b) => `<header class="bar"><a class="logo" href="../index.html" aria-label="VamooseKit home">${mark(l, a, b)}<b>VamooseKit</b></a><nav aria-label="Pages"><a href="../how-it-works.html">How it works</a><a href="../architecture.html">Architecture</a><a href="../watch.html">Watch</a></nav><a class="barbtn" href="${REPO}">GitHub</a></header>`;
const acts = (one = 'Download the kit') => `<p class="acts"><a class="p1" href="${ZIP}">${one}</a><a class="p2" href="${REPO}">View on GitHub</a></p>`;

const views = {
  1: () => `<div class="o o1">${top()}<main><h1>Back up your PC <br>before you reset it.</h1><p class="sub">VamooseKit is free, runs from any USB drive, and checks every file it copies.</p>${acts()}<div class="ground"><img src="${shot}" width="1920" height="1290" alt="The real app: a list of what can be saved from the PC, and a panel with the time, the size and a red Start backup button."></div></main></div>`,
  2: () => `<div class="o o2">${top('#fff', '#fff')}<main><div class="giant" aria-hidden="true">${mark(l, '#a90d19', '#a90d19')}</div><h1>Reset your PC.<br>Keep your files.</h1><div class="side"><p class="sub">A free Windows backup kit that lives on a USB drive.</p>${acts()}</div></main></div>`,
  3: () => `<div class="o o3">${top()}<main><canvas aria-hidden="true"></canvas><div class="words"><h1>The backup that checks itself.</h1><p class="sub">VamooseKit copies your PC to a USB drive, then reads every file back and compares it.</p>${acts()}</div><p class="tip" aria-hidden="true"></p></main></div>`,
  4: () => `<div class="o o4">${top()}<main><h1>One button backs up your PC.</h1><p class="sub">Keep VamooseKit on a USB drive. Open it on your Windows PC and press Start.</p>
    <div class="machine"><section class="plate">${mark(l, '#1b1916', '#c1121f')}<b>VamooseKit</b><span>Demo with made-up files</span></section>
    <section class="lcd"><canvas width="180" height="216" role="img" aria-label="Progress display"></canvas></section>
    <section class="push"><button id="go"><span>Start backup</span></button></section>
    <section class="count"><h2>Files checked</h2><p class="flip" aria-hidden="true"><i>0</i><i>0</i><i>0</i></p></section>
    <section class="dial"><h2>Drive</h2><svg viewBox="0 0 200 118" role="img" aria-label="Drive gauge">${Array.from({ length: 21 }, (_, i) => { const t = Math.PI * (1 - i / 20), r = i % 5 ? 84 : 78; return `<line x1="${100 + r * Math.cos(t)}" y1="${106 - r * Math.sin(t)}" x2="${100 + 93 * Math.cos(t)}" y2="${106 - 93 * Math.sin(t)}"/>`; }).join('')}<path id="needle" d="M97 106 100 26l3 80z"/><circle cx="100" cy="106" r="9"/></svg></section>
    <section class="slip"><h2>Safely copied</h2><div><ul></ul></div></section></div>
    <p class="live" role="status">Ready. Press the red button.</p><p class="acts"><a class="p1" href="${ZIP}">Download the kit</a><a class="p2" href="${REPO}">View on GitHub</a></p></main></div>`,
  5: () => `<div class="o o5">${top()}<main><div class="words"><h1>Your files, in two places.</h1><p class="sub">VamooseKit copies your PC to a USB drive and proves that both sides are the same.</p>${acts()}</div>
    <div class="twins" role="img" aria-label="A large V. Its left half lists files on your PC, its right half lists the same files on your drive."><div class="tw l"><ol>${files.slice(0, 17).map((f, i) => `<li data-i="${i}" style="--i:${i}">${f.split('\\').pop()}</li>`).join('')}</ol></div><div class="tw r"><ol>${files.slice(0, 17).map((f, i) => `<li data-i="${i}" style="--i:${i}">${f.split('\\').pop()}</li>`).join('')}</ol></div><b class="tl">On your PC</b><b class="tr">On your drive</b></div></main></div>`,
  logos: () => `<div class="o sheet"><main><h1>Five static logos</h1>${names.map(k => `<section><div class="big">${mark(k)}</div><div class="lk light">${mark(k, '#141310', '#c1121f')}<b>VamooseKit</b></div><div class="lk dark">${mark(k, '#fff', '#ef3340')}<b>VamooseKit</b></div><div class="lk red">${mark(k, '#fff', '#fff')}<b>VamooseKit</b></div><div class="tiny"><i style="--s:16px">${mark(k, '#141310', '#c1121f')}</i><i style="--s:24px">${mark(k, '#141310', '#c1121f')}</i><i style="--s:40px">${mark(k, '#141310', '#c1121f')}</i></div><div class="why"><h2>${k.toUpperCase()}. ${logos[k].name}</h2><p>${logos[k].why}</p></div></section>`).join('')}</main></div>`
};

/* 3: a field of files. The bright ones draw the chosen logo. */
function field() {
  const c = document.querySelector('.o3 canvas'), main = c.parentElement, tip = document.querySelector('.tip'), g = c.getContext('2d');
  let W, H, S, cols, rows, hit = [], raf, t0 = performance.now(), hover = -1;
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const size = async () => {
    const d = Math.min(2, devicePixelRatio); W = main.clientWidth; H = main.clientHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    S = W < 760 ? 15 : 22; cols = Math.ceil(W / S); rows = Math.ceil(H / S);
    // Draw the logo small, and read which cells it covers.
    const n = W < 760 ? 21 : Math.min(28, Math.floor(rows * .84 / 7) * 7), x0 = W < 760 ? Math.round((cols - n) / 2) : cols - n - 5, y0 = W < 760 ? rows - n - 6 : Math.round((rows - n) / 2);
    const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${n * 4}" height="${n * 4}">${l === 'e' ? solidBlocks : logos[l].draw('#fff', '#f00')}</svg>`); await im.decode();
    const s = new OffscreenCanvas(n * 4, n * 4).getContext('2d'); s.drawImage(im, 0, 0); const D = s.getImageData(0, 0, n * 4, n * 4).data; hit = new Uint8Array(cols * rows);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = ((y * 4 + 2) * n * 4 + x * 4 + 2) * 4; if (D[k + 3] > 128 && x + x0 < cols && y + y0 >= 0 && y + y0 < rows) hit[(y + y0) * cols + x + x0] = D[k + 1] > 100 ? 1 : 2; }
    if (calm) paint(1e9);
  };
  const paint = now => {
    const wave = calm ? 1e9 : (now - t0) / 1000 * 26; g.clearRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x, r = rnd(i), d = wave - x - r * 7, h = hit[i], far = W < 760 ? Math.max(0, Math.min(1, (y * S - 390) / 160)) : Math.max(0, Math.min(1, (x * S / W - .36) / .22));      // quiet behind the words
      g.fillStyle = i === hover ? '#ffffff' : d < 0 ? `hsl(30 6% ${4.5 + 4 * far}%)` : d < 2.2 && (far > .15 || h) ? '#ef3340' : h === 1 ? `hsl(40 14% ${86 + r * 12}%)` : h === 2 ? '#ef3340' : `hsl(30 6% ${4.5 + far * (4 + r * r * 10)}%)`;
      g.fillRect(x * S + 1, y * S + 1, S - 2, S - 2);
    }
    if (!calm && wave < cols + 12) raf = requestAnimationFrame(paint); else raf = 0;
  };
  const go = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  const move = e => { const b = c.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / S), y = Math.floor((e.clientY - b.top) / S); hover = y * cols + x; tip.textContent = files[hover % files.length].split('\\').pop() + ': same on both sides'; tip.style.cssText = `opacity:${e.target === c && e.pointerType === 'mouse' ? 1 : 0};transform:translate(${Math.min(e.clientX - b.left + 16, W - 290)}px,${e.clientY - b.top + 18}px)`; if (e.target !== c) hover = -1; go(); };
  const re = () => size().then(go); re(); addEventListener('resize', re); main.addEventListener('pointermove', move); const out = () => { hover = -1; tip.style.opacity = 0; go(); }; main.addEventListener('pointerleave', out);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', re); };
}

/* 4: the panel. One press runs it. */
function machine() {
  const btn = document.querySelector('#go'), flip = [...document.querySelectorAll('.flip i')], ul = document.querySelector('.slip ul'), say = document.querySelector('.live'), needle = document.querySelector('#needle'), g = document.querySelector('.lcd canvas').getContext('2d');
  const N = 175; let n = 0, tick;
  const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="40" height="40">${logos[l].draw('#fff', '#f00')}</svg>`);
  const show = () => {
    const p = n / N; [...String(n).padStart(3, '0')].forEach((c, i) => flip[i].textContent = c); needle.style.transform = `rotate(${-58 + p * 84}deg)`;
    const s = new OffscreenCanvas(30, 36).getContext('2d'); s.drawImage(im, 3, 4, 24, 24); const D = s.getImageData(0, 0, 30, 36).data; g.fillStyle = '#12100e'; g.fillRect(0, 0, 180, 216);
    for (let y = 0; y < 36; y++) for (let x = 0; x < 30; x++) { const on = D[(y * 30 + x) * 4 + 3] > 110, lit = on && (n === 0 || (28 - y) / 24 <= p); g.fillStyle = lit ? (D[(y * 30 + x) * 4 + 1] > 100 ? '#fff3df' : '#ff4b52') : on ? '#4a3b32' : y > 31 && y < 34 && x / 30 < p ? '#ff4b52' : '#211d1a'; g.fillRect(x * 6 + 1, y * 6 + 1, 4, 4); }
    const want = Math.floor(p * 5); while (ul.children.length < want) ul.insertAdjacentHTML('afterbegin', `<li>${files[ul.children.length].split('\\').pop()}</li>`);
  };
  const end = () => { clearInterval(tick); tick = 0; say.textContent = `Done. ${N} files copied, read back and compared.`; btn.firstChild.textContent = 'Run it again'; btn.disabled = false; };
  btn.onclick = () => { n = 0; ul.innerHTML = ''; btn.disabled = true; say.textContent = 'Copying and checking.'; if (calm) { n = N; show(); end(); return; } tick = setInterval(() => { n = Math.min(N, n + 1); show(); if (n === N) end(); }, 26); };
  im.decode().then(show); return () => clearInterval(tick);
}
function twins() { const t = document.querySelector('.twins'); t.onpointerover = e => { const i = e.target.dataset?.i; t.querySelectorAll('li').forEach(x => x.classList.toggle('on', x.dataset.i === i)); }; t.onpointerleave = () => t.querySelectorAll('.on').forEach(x => x.classList.remove('on')); return () => {}; }

function draw() {
  stop(); document.querySelector('#view').innerHTML = views[o](); stop = o === '3' ? field() : o === '4' ? machine() : o === '5' ? twins() : () => {};
  document.querySelectorAll('#po button').forEach(b => b.setAttribute('aria-pressed', b.value === o)); document.querySelectorAll('#pl button').forEach(b => b.setAttribute('aria-pressed', o !== 'logos' && b.value === l)); document.querySelector('#all').setAttribute('aria-pressed', o === 'logos');
  history.replaceState(null, '', `?o=${o}&l=${l}`); scrollTo(0, 0);
}
for (const k of '12345') { const b = document.createElement('button'); b.value = b.textContent = k; b.setAttribute('aria-label', `Opening ${k}`); b.onclick = () => { o = k; l = pair[k]; draw(); }; document.querySelector('#po').append(b); }
for (const k of names) { const b = document.createElement('button'); b.value = k; b.innerHTML = mark(k, 'currentColor', 'currentColor'); b.setAttribute('aria-label', `Logo ${k.toUpperCase()}, ${logos[k].name}`); b.title = logos[k].name; b.onclick = () => { l = k; if (o === 'logos') o = '1'; draw(); }; document.querySelector('#pl').append(b); }
document.querySelector('#all').onclick = () => { o = 'logos'; draw(); };
draw();
