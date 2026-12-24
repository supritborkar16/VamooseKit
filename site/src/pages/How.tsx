import { useMemo, useState } from 'react';
import { size, seconds, time } from '../hooks';
import { src } from '../links';
import { Term } from '../parts/Term';
import { Tree } from '../parts/Tree';
import choose from '../../../docs/choose.png';
import done from '../../../docs/done.png';

/* ------------------------------------------------ first time, next time */
const first = [
  ['Download', 'On GitHub, press the green Code button and choose Download ZIP. Right-click the ZIP and choose Extract All.'],
  ['Copy it to the stick', 'Drag the extracted folder to your USB drive. The kit itself is under 1 MB.'],
  ['Double-click Open VamooseKit', 'A small helper window opens and stays open: it does the copying. The page appears in your browser.'],
  ['Check the drive', 'Under Saving to it should name your USB drive, not C:. If not, press Change.'],
  ['Press Start backup', 'Leave the stick in. When it is done, read the result, press Finish and eject the drive.']
];
const later = [
  ['Plug in the stick', 'Your kit and your last backup are both on it.'],
  ['Double-click Open VamooseKit', 'It remembers your choices and finds the last backup of this PC.'],
  ['Press Start backup', 'Files that are already there are skipped. Only new and changed ones are copied, so it is much faster.']
];

function Times() {
  const [next, setNext] = useState(false);
  const [at, setAt] = useState(0);
  const list = next ? later : first, last = at === list.length - 1;
  return (
    <div className="times">
      <div className="seg big" role="group" aria-label="Which time">
        <button aria-pressed={!next} onClick={() => { setNext(false); setAt(0); }}>The first time</button>
        <button aria-pressed={next} onClick={() => { setNext(true); setAt(0); }}>Every time after</button>
      </div>
      <ol className="steps">
        {list.map(([name, text], i) => (
          <li key={name} data-on={i === at || undefined} data-past={i < at || undefined}>
            <button onClick={() => setAt(i)} aria-expanded={i === at}>{name}</button>
            {i === at && <div className="stepbody"><p>{text}</p>{!last && <button className="line" onClick={() => setAt(at + 1)}>Next step</button>}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------ the four choices */
type Row = { id: string; name: string; group: string; mb: number; files: number; app?: boolean; must?: boolean; list?: boolean };
const rows: Row[] = [
  { id: 'apps', name: 'List of your apps', group: 'Apps and settings', mb: 0, files: 0, list: true, must: true },
  { id: 'settings', name: 'Settings and bookmarks', group: 'Apps and settings', mb: 1, files: 24, must: true },
  { id: 'code', name: 'VS Code', group: 'Apps and settings', mb: 12, files: 310, app: true },
  { id: 'mc', name: 'Minecraft worlds', group: 'Apps and settings', mb: 1900, files: 5200, app: true },
  { id: 'anki', name: 'Anki', group: 'Study and notes', mb: 64, files: 900, app: true },
  { id: 'notes', name: 'Notes', group: 'Study and notes', mb: 38, files: 420, must: true },
  { id: 'docs', name: 'Documents', group: 'Your files', mb: 4200, files: 3100 },
  { id: 'desk', name: 'Desktop', group: 'Your files', mb: 1100, files: 240 },
  { id: 'pics', name: 'Pictures', group: 'Your files', mb: 18600, files: 6400 },
  { id: 'down', name: 'Downloads', group: 'Your files', mb: 7800, files: 510 },
  { id: 'video', name: 'Videos', group: 'Your files', mb: 31000, files: 140 }
];
const cost = (r: Row) => r.list ? 30 : seconds(r.mb * 2 ** 20, r.files);
type Mode = 'essentials' | 'quickest' | 'everything' | 'mine';
const modes: { id: Mode; name: string; say: string }[] = [
  { id: 'essentials', name: 'Essentials', say: 'App list, settings, notes, and app data up to 100 MB each. Not your Documents or Pictures.' },
  { id: 'quickest', name: 'Quickest', say: 'As many rows as fit in about 5 minutes, the fastest first.' },
  { id: 'everything', name: 'Everything', say: 'All your files, app data and the app list. Not Windows, programs or caches.' },
  { id: 'mine', name: 'My choice', say: 'Only what you tick.' }
];
function pick(m: Mode): Set<string> {
  if (m === 'essentials') return new Set(rows.filter(r => r.must || (r.app && r.mb <= 100)).map(r => r.id));
  if (m === 'quickest') {
    const on = new Set(['apps']); let left = 300;
    for (const r of rows.filter(r => !r.list).sort((a, b) => cost(a) - cost(b))) { if (cost(r) > left) break; left -= cost(r); on.add(r.id); }
    return on;
  }
  return new Set(rows.map(r => r.id));
}
const sticks = [{ name: '32 GB', b: 30 * 2 ** 30 }, { name: '64 GB', b: 60 * 2 ** 30 }, { name: '128 GB', b: 119 * 2 ** 30 }];

function Choices() {
  const [mode, setMode] = useState<Mode>('everything');
  const [on, setOn] = useState(() => pick('everything'));
  const [stick, setStick] = useState(1);
  const sum = useMemo(() => rows.filter(r => on.has(r.id)).reduce((s, r) => ({ b: s.b + r.mb * 2 ** 20, f: s.f + r.files, t: s.t + cost(r) }), { b: 0, f: 0, t: 0 }), [on]);
  const room = sticks[stick].b - 100 * 2 ** 20, over = sum.b - room;
  const toggle = (id: string) => { const s = new Set(on); if (!s.delete(id)) s.add(id); setOn(s); setMode('mine'); };
  return (
    <div className="choices">
      <div>
        <div className="seg" role="group" aria-label="Quick choices">
          {modes.map(m => <button key={m.id} aria-pressed={m.id === mode} onClick={() => { setMode(m.id); if (m.id !== 'mine') setOn(pick(m.id)); }}>{m.name}</button>)}
        </div>
        <p className="soft say" role="status">{modes.find(m => m.id === mode)!.say}</p>
        {[...new Set(rows.map(r => r.group))].map(g => (
          <fieldset key={g}><legend>{g}</legend>
            {rows.filter(r => r.group === g).map(r => (
              <label key={r.id} className="crow" data-on={on.has(r.id) || undefined}>
                <input type="checkbox" checked={on.has(r.id)} onChange={() => toggle(r.id)} /><span>{r.name}</span>
                <span className="num">{r.list ? 'a list' : size(r.mb * 2 ** 20)}</span><span className="num soft">{time(cost(r))}</span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <aside className="cost">
        <p className="soft">Saving to a stick of</p>
        <div className="seg" role="group" aria-label="Size of the stick">{sticks.map((s, i) => <button key={s.name} aria-pressed={i === stick} onClick={() => setStick(i)}>{s.name}</button>)}</div>
        <p className="bigtime">{on.size ? time(sum.t) : 'Nothing chosen'}</p>
        <p>{size(sum.b)}, {sum.f.toLocaleString('en')} files</p>
        <div className="meter tall" data-over={over > 0 || undefined}><i style={{ width: `${Math.min(100, sum.b / sticks[stick].b * 100)}%` }} /></div>
        <p role="status" className={over > 0 ? 'bad' : 'soft'}>{over > 0 ? `It does not fit: ${size(over)} too much. Switch something off, or take a bigger stick.` : `${size(room - sum.b)} left on the stick, plus 100 MB the kit keeps free.`}</p>
        <p className="soft small">Made-up files. The times use the kit's own sum for a usual stick.</p>
      </aside>
    </div>
  );
}

/* ------------------------------------------------ the copy button */
export function Copy({ text }: { text: string }) {
  const [say, setSay] = useState('Copy command');
  return (
    <div className="cmd"><code>{text}</code><button className="line" onClick={() => navigator.clipboard.writeText(text).then(() => setSay('Copied'), () => setSay('Select it and press Ctrl+C')).finally(() => setTimeout(() => setSay('Copy command'), 2500))}>{say}</button></div>
  );
}

export default function How() {
  return (
    <>
      <section className="wrap pagetop"><h1>Plug in, double-click, press one button.</h1><p className="lead">Setting up takes a few minutes, once. From then on the stick has everything it needs.</p><Times /></section>

      <section className="wrap"><h2>Four ways to choose</h2><p className="lead">Press one and see which rows it ticks, how long it takes and whether it fits.</p><Choices /></section>

      <section className="tint">
        <div className="wrap phases">
          <h2>What it does while you wait</h2>
          <ol>
            <li><b>Looks</b><p>It goes through your folders and counts files and sizes. It opens small files where needed, to spot <Term of="key">private keys</Term>.</p></li>
            <li><b>Plans</b><p>It measures how fast the drive is, works out the time, and makes sure everything fits before the first copy.</p></li>
            <li><b>Copies and checks</b><p>Each file is copied, read back from the drive and compared with the original.</p></li>
            <li><b>Reports</b><p>It says what is safe, what could not be copied and why, and what you did not choose.</p></li>
          </ol>
          <p><a className="more" href="./architecture.html">See each step from the inside</a></p>
        </div>
      </section>

      <section className="wrap shot flip">
        <div><h2>You get a straight answer</h2><p>The finished page has three lists: safely copied, not in this backup, and what you did not choose. Read it before you erase a PC, and open a few files from the drive.</p></div>
        <img src={done} width="1920" height="1200" loading="lazy" alt="The finished page: a list of everything that was safely copied, with the number of files and the size." />
      </section>

      <section className="wrap leftout">
        <h2>What it leaves out on purpose</h2>
        <table>
          <thead><tr><th>Left out</th><th>Why</th></tr></thead>
          <tbody>
            <tr><td>Known places of passwords, sign-ins and private keys</td><td>A backup has no password, so these should not be in it.</td></tr>
            <tr><td>Windows and installed programs</td><td>They cannot be copied that way. You get a list of your apps instead.</td></tr>
            <tr><td><Term of="cache">Caches</Term>, <Term of="modules"><code>node_modules</code></Term> and the like</td><td>They can be made or downloaded again.</td></tr>
            <tr><td><Term of="onedrive">OneDrive</Term> files that are only online</td><td>They are not on your PC. Choose “Always keep on this device” first, then they are saved.</td></tr>
          </tbody>
        </table>
        <p className="callout">It cannot recognise everything. A document in which you typed a password yourself is copied like any other file.</p>
      </section>

      <section className="wrap">
        <h2>Getting your files back</h2>
        <p className="lead">A backup is a normal folder. Open it on any PC, even without the kit, and copy back what you need. Press a file to look inside.</p>
        <Tree />
        <h3 className="gap">Install your apps again</h3>
        <p>Open a terminal in the <code>apps</code> folder. This needs internet, and works for apps that Windows can find.</p>
        <Copy text="winget import -i winget.json --ignore-unavailable --ignore-versions" />
      </section>

      <section className="wrap shot">
        <div><h2>Ready to try it?</h2><p>The checklist takes you through your first backup and remembers where you are.</p><p className="actions"><a className="go" href="./get-started.html">Start the checklist</a><a className="line" href={src('README.md')}>Read the README</a></p></div>
        <img src={choose} width="1920" height="1290" loading="lazy" alt="The kit's main page with the red Start backup button." />
      </section>
    </>
  );
}
