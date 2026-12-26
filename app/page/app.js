// The page of VamooseKit. It only shows and asks: app/helper.ps1 does the work on this PC. Nothing here goes to the internet.
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
if (/^#[0-9a-f]{48}$/.test(location.hash)) { sessionStorage.kit = location.hash.slice(1); history.replaceState(null, '', '/'); }
addEventListener('hashchange', () => { if (location.hash.length > 40) location.reload(); });      // the kit was started again in this tab
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const put = (e, text) => { if (e.textContent !== text) e.textContent = text; };
const size = n => n >= 1073741824 ? +(n / 1073741824).toFixed(1) + ' GB' : n >= 1048576 ? Math.round(n / 1048576) + ' MB' : Math.ceil(n / 1024) + ' KB';
const many = (n, w = 'file') => n.toLocaleString('en') + ' ' + w + (n === 1 ? '' : 's');
const time = s => s < 50 ? Math.max(1, Math.ceil(s)) + ' sec' : s < 5400 ? Math.max(1, Math.round(s / 60)) + ' min' : +(s / 3600).toFixed(1) + ' hours';
const names = a => a.length > 3 ? a.slice(0, 2).join(', ') + ' and ' + (a.length - 2) + ' more' : a.join(', ').replace(/, ([^,]*)$/, ' and $1');
const page = Math.random().toString(36).slice(2);      // tells this page from another tab, so the helper knows when the last one is closed
let S = null, tab = 'backup', over = false, misses = 0, noteTimer;

function note(text, stay) { const n = $('#note'); n.textContent = text || ''; n.hidden = !text; clearTimeout(noteTimer); if (text && !stay) noteTimer = setTimeout(() => { n.hidden = true; }, 7000); }
async function ask(path, body) {
  const r = await fetch('/api/' + path, { method: 'POST', headers: { 'X-Kit': sessionStorage.kit || '' }, body: JSON.stringify(body || {}) });
  const j = await r.json(); if (!r.ok) { const e = new Error(j.error); e.said = true; e.old = j.old; throw e; } return j;
}
async function tell(path, body) { try { const j = await ask(path, body); if (j.rows) show(j); return j; } catch (e) { note(e.said ? e.message : 'The helper does not answer. Look for the window "VamooseKit helper".'); return null; } }

// ---------------------------------------------------------------- a question in a box
function box(title, lines, yes, no = 'Back') {
  const d = $('#box'); d.querySelector('h2').textContent = title; const b = d.querySelector('.body'); b.replaceChildren(...lines.map(l => l instanceof Node ? l : el('p', '', l)));
  const [n, y] = d.querySelectorAll('.keys button'); n.textContent = no; y.textContent = yes || ''; y.hidden = !yes;
  return new Promise(ok => { const end = v => { d.oncancel = null; d.close(); ok(v); }; n.onclick = () => end(false); y.onclick = () => end(true); d.oncancel = e => { e.preventDefault(); end(false); }; d.showModal(); d.end = end; });
}

// ---------------------------------------------------------------- the list
const rowEls = new Map(), groupEls = new Map();
function makeRow(r) {
  const e = el('label', 'row'); e.check = el('input'); e.check.type = 'checkbox'; e.check.onchange = () => tell('switch', { ids: [r.id], on: e.check.checked });
  const mid = el('span'); e.name = el('b'); e.info = el('small'); e.warn = el('small', 'warn'); mid.append(e.name, e.info, e.warn);
  if (r.own) { const x = el('button', 'link small', 'Take off the list'); x.onclick = v => { v.preventDefault(); tell('remove', { id: r.id }); }; mid.append(x); }
  e.size = el('span', 'num'); e.secs = el('span', 'num secs'); e.state = el('span', 'state'); e.run = el('i', 'run'); e.append(e.check, mid, e.size, e.secs, e.state, e.run); return e;
}
function showRows() {
  const seen = new Set(), queued = new Set(S.queue.flatMap(q => q.ids)), job = S.job;
  for (const g of S.groups) {
    const rows = S.rows.filter(r => r.group === g.id); let G = groupEls.get(g.id);
    if (!rows.length) { if (G) G.hidden = true; continue; }
    if (!G) { G = el('section', 'group'); const h = el('div', 'ghead'); G.all = el('button', 'link small'); G.all.onclick = () => { const now = S.rows.filter(r => r.group === g.id); tell('switch', { ids: now.map(r => r.id), on: !now.every(r => r.on) }); }; h.append(el('h2', '', g.name), el('p', '', g.info), G.all); G.append(h); groupEls.set(g.id, G); $('#groups').append(G); }
    G.hidden = false; put(G.all, rows.every(r => r.on) ? 'None' : 'All');
    for (const r of rows) {
      seen.add(r.id); let e = rowEls.get(r.id); if (!e) { e = makeRow(r); rowEls.set(r.id, e); } if (e.parentNode !== G) G.append(e);
      const list = r.id === 'apps', w = [], go = job && job.ids.includes(r.id) ? job.rows[r.id] : null;
      if (e.check.checked !== r.on) e.check.checked = r.on; e.classList.toggle('off', !r.on); put(e.name, r.name); put(e.info, r.info);
      if (r.gap && r.gap.kind !== 'empty') w.push(r.gap.text); if (r.open && r.on) w.push(r.name + ' is open. Close it first for a clean copy.'); if (r.big) w.push(many(r.big) + ' over 4 GB cannot go on this drive.');
      put(e.warn, w.join(' ')); e.warn.hidden = !w.length;
      put(e.size, list ? 'a list' : !r.done && !r.files ? '...' : r.files ? size(r.size) : r.gap && r.gap.kind !== 'empty' ? 'none' : 'empty');
      put(e.secs, list || !r.done || !r.needFiles || r.inside ? '' : time(r.secs));
      let text = r.inside && r.on ? 'with ' + r.inside : r.text, kind = r.kind;
      if (go) { text = go.kind === 'now' ? Math.floor(go.share * 100) + '% done' : go.text; kind = go.kind; } else if (job && job.ids.includes(r.id)) { text = job.phase === 'apps' && list ? 'making the list' : 'being checked'; kind = 'now'; } else if (queued.has(r.id)) { text = 'next in line'; kind = 'now'; }
      put(e.state, text); e.state.className = 'state ' + kind; e.run.style.width = go && go.kind === 'now' ? go.share * 100 + '%' : '0';
    }
  }
  for (const [id, e] of rowEls) if (!seen.has(id)) { e.remove(); rowEls.delete(id); }
}

// ---------------------------------------------------------------- the finished screen: what is safely on the drive
let safeKey = '';
function showSafe() {
  const r = S.result, i = r && r.inside, on = !!i && !S.job && !S.queue.length; if (on && $('#safe').hidden) scrollTo(0, 0); $('#safe').hidden = !on; $('#pick').hidden = on; if (!on) return;
  const lost = i.missing.filter(m => !m.empty).length + r.badCount, key = JSON.stringify(r); if (key === safeKey) return; safeKey = key; const where = 'drive ' + (S.to.root || '').replace(/:?\\$/, '') + (S.to.label ? ' (' + S.to.label + ')' : '');
  const calm = t => t.replace(/^SAVES NOTHING: (.)/, (m, a) => a.toUpperCase()).replace(/^ONLY A PART/, 'Only a part');
  put($('#safehead'), r.state !== 'done' ? 'Stopped. This much is safe' : lost ? 'Saved, with some things missing' : 'Everything you chose is safe');
  put($('#safesay'), `${many(i.files)}, ${size(i.size)}, on ${where}. ${r.state === 'done' ? 'Every copy was read back from the drive and matched the original.' : 'Start again and it goes on from here.'}`);
  const row = (a, b, c) => { const l = el('li'), n = el('span', '', a); if (b) n.append(el('small', '', b)); l.append(n); if (c) l.append(el('span', 'num soft', c)); return l; }, count = x => x.text || many(x.files) + ', ' + size(x.size);
  put($('#savedhead'), 'Safely copied'); $('#savedbox').hidden = !i.saved.length; $('#saved').replaceChildren(...i.saved.map(x => row(x.name, '', count(x))));
  const miss = [...i.missing.map(x => row(x.name, calm(x.why))), ...r.bad.slice(0, 100).map(x => row(x.path, x.why))]; $('#missbox').hidden = !miss.length; $('#missing').replaceChildren(...miss);
  $('#leftbox').hidden = !i.left.length; $('#leftout').replaceChildren(...i.left.map(x => row(x.name, '', count(x))));
}
$('#more').onclick = () => tell('seen'); $('#openlast').onclick = () => tell('openlast'); $('#readlast').onclick = () => tell('openlast', { summary: true }); $('#guide').onclick = () => tell('guide');

// ---------------------------------------------------------------- the panel with what it costs
function waitingRows() { const busy = new Set([...(S.job ? S.job.ids : []), ...S.queue.flatMap(q => q.ids)]); return S.rows.filter(r => r.on && !busy.has(r.id) && !(S.job && r.inside) && r.kind !== 'saved'); }
function showCost() {
  const s = S.sum, t = S.to, job = S.job, res = S.result, busy = !!(job || S.queue.length), wait = s.wait && !busy;
  put($('#toname'), (t.root || t.dir).replace(/\\$/, '') + (t.label ? ' ' + t.label : '')); $('#change').hidden = busy;
  $('#plan').hidden = busy || !!res; $('#going').hidden = !busy; $('#done').hidden = busy || !res;
  const nothing = !s.n, up = s.n && !s.need && !s.files && !wait, left = t.free - s.need, short = s.need + t.spare - t.free;
  put($('#time'), nothing ? 'Nothing yet' : wait ? 'Counting' : up ? 'Up to date' : time(s.time));
  put($('#amount'), nothing ? 'Switch something on in the list.' : (up ? 'Everything you chose is on the drive.' : `${size(Math.min(s.need, s.size))} to copy, ${many(s.files)}${S.last && !wait ? ' new or changed' : ''}`) + (wait ? ' so far' : ''));
  if (busy) {
    const p = job ? Math.floor(job.share * 100) : 0, looking = !job || job.phase !== 'copying'; put($('#percent'), looking ? 'Preparing' : p + '%'); $('#gobar').style.width = (looking ? 0 : job.share * 100) + '%';
    put($('#left'), !job ? 'Starting' : job.stopping ? 'Stopping' : job.phase === 'looking' ? 'Looking for new and changed files' : job.phase === 'apps' ? 'Making the list of your apps. This can take a minute' : job.part === 'Last check' ? 'Last check of every file' : (job.left ? 'About ' + time(job.left) + ' left' : 'Working out the time') + (job.rate > 1e5 ? ', ' + size(job.rate) + ' a second' : ''));
    put($('#nowfile'), job && job.now ? job.now : ''); $('#nowfile').title = job && job.now || '';
    $('#queue').replaceChildren(...S.queue.map((q, i) => { const l = el('li', '', 'Next: ' + names(q.names)), x = el('button', 'link small', 'Remove'); x.onclick = () => tell('unqueue', { at: i }); l.append(x); return l; }));
  }
  if (!busy && res) {
    const good = res.state === 'done', lost = res.inside ? res.inside.missing.filter(m => !m.empty).length : 0, full = good && !res.badCount && !lost;
    put($('#donehead'), full ? 'All saved' : good ? 'Saved, but not all' : res.state === 'stopped' ? 'Stopped' : 'Not complete');
    put($('#donesay'), res.say ? res.say : (res.copied || res.old ? `${many(res.copied)} copied and checked, ${size(res.bytes)}. ${res.old ? many(res.old) + (res.old === 1 ? ' was' : ' were') + ' there already.' : ''} ` : '') + (good ? '' : 'Start again and it goes on from here.') + (res.apps ? ' ' + res.apps : ''));
  }
  // the drive and the PC
  const more = job && job.phase === 'copying' ? job.need : s.need, used = Math.max(0, t.total - t.free), base = Math.max(1, t.total);
  const [a, b] = $$('#drivebar i'); a.style.width = Math.min(100, used / base * 100) + '%'; b.style.width = Math.min(100 - used / base * 100, more / base * 100) + '%'; $('#drivebar').parentNode.hidden = !t.here;
  put($('#d-used'), size(used)); put($('#d-add'), size(job ? more : Math.min(more, s.size))); put($('#d-free'), t.free - more < 0 ? 'does not fit' : size(t.free - more));
  const part = s.max ? s.size / s.max : 0; $('#pcbar').style.width = part * 100 + '%';
  put($('#pcsay'), s.max ? `This covers ${size(s.size)} of ${size(s.max)}${part > .995 ? ', all that can be saved' : ', ' + Math.round(part * 100) + '%'}.` : 'Counting your files.');
  const w = []; if (!t.here) w.push(['bad', 'This drive is not connected. Connect it, or choose another one.']); else if (t.windows) w.push(['', 'Windows is on this drive. If the PC is reset or breaks, this backup is lost with it.']);
  if (!busy && t.here && short > 0 && s.need) w.push(['bad', `Too big by ${size(short)}.`, 'Keep only what fits', () => tell('fit')]);
  const off = S.rows.filter(r => r.on && r.gap && r.gap.kind !== 'empty'); if (!busy && !res && off.length) w.push(['', `Only partly saved or not at all: ${names(off.map(r => r.name))}. The list says why.`]);
  const key = JSON.stringify(w.map(x => x.slice(0, 3))); if ($('#warn').dataset.key !== key) { $('#warn').dataset.key = key; $('#warn').replaceChildren(...w.map(x => { const p = el('p', x[0], x[1] + ' '); if (x[2]) { const k = el('button', 'link', x[2]); k.onclick = x[3]; p.append(k); } return p; })); }
  const g = $('#go'), add = waitingRows(); $('#stop').hidden = !busy;
  if (busy) { put(g, add.length ? `Add ${names(add.map(r => r.name))}` : 'Nothing more to add'); g.disabled = !add.length || job && job.stopping; }
  else { put(g, res ? 'Back up again' : S.last ? 'Update backup' : 'Start backup'); g.disabled = nothing || wait || !t.here || short > 0 && !!s.need; }
  put($('#foot'), busy ? 'Keep the drive in and the lid open. You can switch on more in the list and add it.' : (S.last ? `Last backup here: ${S.last.when}${S.last.state === 'done' ? '' : ', not complete'}. Only new and changed files are copied, and a changed file replaces its older copy. ` : '') + 'There is no password on a backup: anyone with this drive can read it.');
  document.title = busy && job && job.phase === 'copying' ? Math.floor(job.share * 100) + '% VamooseKit' : 'VamooseKit';
}
function show(j) {
  S = j; put($('#ask'), `What should be saved from ${S.pc}?`);
  if (!$('#choices').children.length) for (const c of S.choices) { const b = el('button', '', c.name); b.dataset.id = c.id; b.onclick = () => tell('choice', { id: c.id }); $('#choices').append(b); }
  for (const b of $('#choices').children) { const on = b.dataset.id === S.choice; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } put($('#choiceinfo'), S.choices.find(c => c.id === S.choice).info); showRows(); showCost(); showSafe();
}
$('#go').onclick = async () => {
  const j = S.to.windows && !S.job; if (j && !await box('Save it on the Windows drive?', ['This copy is on the same drive as Windows. If the PC is reset, lost or broken, the backup goes with it.', 'A USB stick or another drive is safer.'], 'Save it here anyway', 'Choose another drive')) { $('#change').click(); return; }
  tell('start', { sure: true });
};
$('#stop').onclick = async () => { if (await box('Stop the backup?', ['What is saved stays saved. You can go on later from the same place.'], 'Stop', 'Keep going')) tell('stop'); };
$('#change').onclick = async () => {
  const j = await tell('drives'); if (!j) return; const d = $('#box');
  const list = j.drives.map(x => { const b = el('button', 'pickdrive' + (x.now ? ' on' : '')); b.append(el('strong', '', x.root.replace(/\\$/, '') + ' ' + (x.label || '')), el('small', '', `${size(x.free)} free of ${size(x.total)}${x.stick && !x.windows ? ', this stick' : ''}`)); if (x.windows) b.append(el('small', 'warn', 'Windows is on this drive: a reset erases it')); if (x.fat) b.append(el('small', '', 'Files over 4 GB do not fit on it (FAT32)')); b.onclick = async () => { d.end(false); if (!x.now) { note('Looking at that drive.', true); if (await tell('to', { root: x.root })) note(''); } }; return b; });
  if (!j.drives.some(x => !x.windows)) list.push(el('p', '', 'Only the Windows drive is connected. Plug in a stick, then press Change again.')); box('Where should it be saved?', list, null);
};

// ---------------------------------------------------------------- find and add
let findTimer, findNo = 0;
async function find() {
  clearTimeout(findTimer); const no = ++findNo, text = $('#find').value, h = $('#hits'); let j = null; try { j = await ask('search', { text }); } catch (e) { if (e.said) note(e.message); return; } if (no !== findNo) return;
  if (!text.trim()) { h.hidden = true; return; }
  h.hidden = false; h.replaceChildren(el('p', '', (j.busy ? `Looking, ${j.count.toLocaleString('en')} found` : j.count ? `${j.count >= 1000 ? '1,000 or more' : j.count.toLocaleString('en')} found` : 'No name like that was found') + (j.count > 40 ? '. These are the first 40, type more to narrow it down.' : '.')), ...j.hits.map(x => {
    const r = el('div', 'hit'), n = el('span', '', x.name + (x.folder ? '\\' : '')); n.append(el('small', '', x.path)); r.append(n, el('span', 'num', size(x.size)));
    if (x.inside) r.append(el('span', 'soft small', 'in ' + x.inside)); else { const b = el('button', 'link', x.id ? 'Take off' : 'Add'); b.onclick = async () => { if (await tell(x.id ? 'remove' : 'add', x.id ? { id: x.id } : { path: x.path })) find(); }; r.append(b); } return r; }));
  if (j.busy) findTimer = setTimeout(find, 600);
}
$('#find').oninput = () => { clearTimeout(findTimer); findTimer = setTimeout(find, 180); };
document.addEventListener('pointerdown', e => { if (!e.target.closest('.find')) { $('#hits').hidden = true; clearTimeout(findTimer); findNo++; } });
$('#find').onfocus = () => { if ($('#find').value.trim()) find(); }; $('#find').onkeydown = e => { if (e.key === 'Escape') { $('#find').value = ''; find(); } };

// ---------------------------------------------------------------- Google Drive
let D = null; const line = []; let sending = 0;
function showDrive(j) {
  D = j; const app = j.to === 'app'; put($('#dropto'), app ? 'or click to choose. They go straight to Google Drive.' : 'or click to choose. They are copied to your stick, ready for Drive.');
  put($('#waithead'), j.files ? `Waiting on your stick: ${many(j.files)}, ${size(j.size)}` : 'Waiting on your stick');
  $('#waiting').replaceChildren(...(j.items.length ? j.items.map(x => { const l = el('li'); l.append(el('span', '', x.name + (x.folder ? '\\' : '')), el('span', 'num soft', (x.folder ? many(x.files) + ', ' : '') + size(x.size))); return l; }) : [el('li', 'none', 'Nothing yet. Drop something above.')]));
  if (document.activeElement !== $('#link')) $('#link').value = j.link; $('#appbox').hidden = !j.app; $('#direct').checked = app; put($('#appsay'), `Google Drive is installed on this PC (${j.app}). Files go to its folder "From USB kit", in the account that is signed in on this PC.`);
}
async function loadDrive() { const j = await tell('drop'); if (j) showDrive(j); }
async function walk(entry, path) {      // every file in a dropped folder
  if (entry.isFile) return [{ file: await new Promise((a, b) => entry.file(a, b)), name: path + entry.name }];
  const r = entry.createReader(), out = []; for (;;) { const some = await new Promise((a, b) => r.readEntries(a, b)); if (!some.length) return out; for (const e of some) out.push(...await walk(e, path + entry.name + '/')); }
}
function send(x) {
  const l = el('li'), b = el('span', 'bar'), i = el('i', 'main'), s = el('span', 'soft small', 'waiting'); b.append(i); l.append(el('span', '', x.name), b, s); $('#ups').append(l); line.push({ ...x, l, i, s }); next();
}
function next() {
  if (sending || !line.length) return; const x = line.shift(), q = new XMLHttpRequest(); sending = 1; const end = (text, good) => { put(x.s, text); sending = 0; if (good) setTimeout(() => x.l.remove(), 2500); if (!line.length) loadDrive(); next(); };
  q.open('POST', '/api/upload'); q.setRequestHeader('X-Kit', sessionStorage.kit || ''); q.setRequestHeader('X-Name', encodeURIComponent(x.name));
  q.upload.onprogress = e => { x.i.style.width = e.loaded / Math.max(1, e.total) * 100 + '%'; put(x.s, 'copying'); };
  q.onload = () => { let j = {}; try { j = JSON.parse(q.responseText); } catch { } if (q.status === 200) { x.i.style.width = '100%'; end('saved', true); } else end(j.error || 'not saved'); }; q.onerror = () => end('not saved: could not be read, or no room'); q.send(x.file);
}
const drop = $('#drop');
addEventListener('dragover', e => { e.preventDefault(); if (tab === 'drive') drop.classList.add('over'); }); addEventListener('dragleave', e => { if (!e.relatedTarget) drop.classList.remove('over'); });
addEventListener('drop', async e => {
  e.preventDefault(); drop.classList.remove('over'); if (over || !e.dataTransfer.types.includes('Files')) return; const items = [...e.dataTransfer.items].filter(i => i.kind === 'file').map(i => i.webkitGetAsEntry && i.webkitGetAsEntry() || i.getAsFile()).filter(Boolean); if (tab !== 'drive') go('drive');
  for (const i of items) try { for (const f of i instanceof File ? [{ file: i, name: i.name }] : await walk(i, '')) send(f); } catch { note(`${i.name} could not be read.`); }
});
drop.onclick = () => $('#files').click(); drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#files').click(); } }; $('#files').onclick = e => e.stopPropagation();
$('#files').onchange = e => { for (const f of e.target.files) send({ file: f, name: f.name }); e.target.value = ''; };
$('#opendrop').onclick = () => tell('opendrop'); $('#takeout').onclick = () => { open(D && D.link || 'https://drive.google.com/drive/my-drive', '_blank', 'noopener'); tell('opendrop'); };
$('#savelink').onclick = async () => { const j = await tell('drive', { link: $('#link').value }); if (j) { $('#link').blur(); showDrive(j); note(j.link ? 'Saved. The red button opens that folder now.' : 'The link is removed.'); } }; $('#direct').onchange = async e => { const j = await tell('drive', { to: e.target.checked ? 'app' : 'stick' }); if (j) showDrive(j); };

// ---------------------------------------------------------------- my backups, and the kit
async function loadPast() {
  const j = await tell('backups'); if (!j) return; const out = j.backups.map(b => {
    const s = el('section', 'past'), h = el('div', 'headrow'), t = el('div'), k = el('div', 'links'); t.append(el('h2', '', b.when + ', ' + b.who), el('p', 'state ' + b.kind, b.state), el('p', 'soft small', [b.files, b.size, b.drive].filter(Boolean).join(', ')));
    const o = el('button', 'link', 'Open folder'); o.onclick = () => tell('openbackup', { dir: b.dir }); k.append(o); if (b.summary) { const y = el('button', 'link', 'Read summary'); y.onclick = () => tell('openbackup', { dir: b.dir, summary: true }); k.append(y); } h.append(t, k);
    const u = el('ul'); u.append(...b.parts.map(p => { const l = el('li'); l.append(el('span', '', p.name), el('span', '', p.text)); return l; })); s.append(h, u); return s; });
  $('#backups').replaceChildren(el('p', 'soft', out.length ? 'To put files back, press "Open folder", open "files" and copy what you need.' + (S && S.kit ? ' Or open the full kit menu, press 6 and then R.' : '') : 'None yet on the drives that are connected. Your first one appears here.'), ...out);
  if (tab === 'past' && j.backups.some(b => !b.parts.length)) setTimeout(() => { if (tab === 'past' && !over) loadPast(); }, 1500);
}
async function loadKit() {
  const j = await tell('kit'); if (!j) return; const none = t => [el('li', 'none', t)];
  $('#apps').replaceChildren(...j.apps.map(a => { const l = el('li'), n = el('span', '', a.name); n.append(el('small', '', a.info)); l.append(n); if (a.here) { const b = el('button', 'line', 'Open'); b.onclick = () => tell('run', { id: a.id }); l.append(b); } else l.append(el('span', 'soft small', 'not on this drive')); return l; }));
  put($('#mhead'), j.missionCount ? `Missions, ${j.missionCount} open` : 'Missions'); put($('#ihead'), j.ideaCount ? `Ideas, ${j.ideaCount} saved` : 'Ideas');
  $('#missions').replaceChildren(...(j.missions.length ? j.missions.map(m => { const l = el('li'); l.append(el('span', '', m.text), el('span', 'soft small', m.due)); return l; }) : none('No open missions. Add them in the full kit menu.')));
  $('#ideas').replaceChildren(...(j.ideas.length ? j.ideas.map(i => el('li', '', i)) : none('No ideas saved yet.')));
}
function go(t) { tab = t; for (const m of $$('main')) m.hidden = m.id !== t; for (const b of $$('nav button')) b.classList.toggle('on', b.dataset.tab === t); scrollTo(0, 0); ({ drive: loadDrive, past: loadPast, kit: loadKit }[t] || (() => { }))(); }
for (const b of $$('[data-tab]')) b.onclick = e => { e.preventDefault(); if (!over) go(b.dataset.tab); };

// ---------------------------------------------------------------- the end, and the heartbeat
function bye(head, text) { over = true; if ($('#box').open) $('#box').close(); note(''); go('bye'); put($('#bye h1'), head); put($('#bye p'), text); $('.top nav').hidden = true; $('#finish').hidden = true; }
const working = () => !!(S && (S.job || S.queue.length) || sending || line.length);
$('#finish').onclick = async () => {
  const busy = working(); if (busy && !await box('It is still copying', ['If you finish now, the copying stops. What is saved stays saved, and you can go on later.'], 'Stop and finish', 'Keep going')) return;
  if (await tell('quit', { sure: !!busy })) bye('Finished', 'The kit is closed. Before you pull the drive out, use "Safely Remove Hardware" next to the clock. Then you can close this tab.');
};
// Closing the page is the same as Finish, so nothing keeps the drive busy. While it copies, the browser asks first.
addEventListener('beforeunload', e => { if (!over && working()) e.preventDefault(); });
addEventListener('pagehide', () => { if (!over) fetch('/api/leave', { method: 'POST', keepalive: true, headers: { 'X-Kit': sessionStorage.kit || '' }, body: JSON.stringify({ page }) }).catch(() => { }); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });      // back to a page that said it was closed
async function beat() {
  if (over) return; let wait = 1500;
  try { const j = await ask('state', { page }); $('nav [data-tab=kit]').hidden = !j.kit; if (misses > 2) note(''); misses = 0; show(j); wait = j.job || j.queue.length ? 600 : j.sum.wait ? 500 : 2500; }
  catch (e) { if (e.old) { bye('Open the kit again', 'This page belongs to an earlier start. Double-click "Open VamooseKit" on your drive.'); return; } if (++misses > 2) note('The helper does not answer. If it was closed, double-click "Open VamooseKit" on your drive.', true); }
  setTimeout(beat, wait);
}
beat();
