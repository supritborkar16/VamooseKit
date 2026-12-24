import { useEffect, useState } from 'react';
import { src } from '../links';
import { useCalm, useMedia } from '../hooks';

type Id = 'bat' | 'helper' | 'web' | 'page' | 'engine' | 'pc' | 'usb';
type Node = { id: Id; name: string; kind: string; wide: [number, number]; tall: [number, number]; say: string; facts: string[]; file?: string; line?: number };

const nodes: Node[] = [
  { id: 'bat', name: 'Open VamooseKit.bat', kind: 'What you double-click', wide: [11, 20], tall: [27, 8], say: 'Twelve short lines. It checks that the app folder is next to it, then starts the PowerShell that every Windows has.', facts: ['Nothing is installed', 'The helper window starts minimised'], file: 'Open%20USB%20Kit.bat' },
  { id: 'helper', name: 'Helper', kind: 'PowerShell, makes the decisions', wide: [38, 20], tall: [27, 29], say: 'The boss. It makes sure only one kit runs at a time, starts the web server and the engine, and then goes round in a loop: answer one question from the page, do the next small piece of the job, repeat.', facts: ['A few times a second', 'Stops by itself after about half an hour without a page'], file: 'app/helper.ps1', line: 50 },
  { id: 'web', name: 'Local web server', kind: 'C#, guards the door', wide: [66, 20], tall: [73, 29], say: 'It serves the page and takes its questions. It listens on this PC only, and every order must carry a secret key that is made fresh at each start.', facts: ['Starts at port 47810 and tries up to 40', 'A new key of 24 random bytes each time'], file: 'app/web.ps1', line: 32 },
  { id: 'page', name: 'Page in your browser', kind: 'Shows and asks', wide: [90, 20], tall: [73, 8], say: 'Everything you see. It never touches a file itself. It only shows what the helper tells it and sends back what you press.', facts: ['Works offline', 'Closing it does not lose the backup'], file: 'app/page/app.js' },
  { id: 'engine', name: 'Backup engine', kind: 'C#, looks, copies, checks', wide: [38, 72], tall: [27, 58], say: 'The worker. It talks to Windows directly, so it can handle very long paths, skip online-only files without downloading them, and read a copy back past the memory of Windows.', facts: ['Built on your PC when the kit starts', 'Reads your files, never changes them'], file: 'app/engine/pcbackup-engine.ps1', line: 270 },
  { id: 'pc', name: 'Your files', kind: 'On the PC, only read', wide: [11, 72], tall: [27, 88], say: 'Documents, Pictures, Desktop, notes, app data. During a backup nothing here is changed, moved or deleted.', facts: ['Open for reading only'] },
  { id: 'usb', name: 'PC backups', kind: 'On the USB stick', wide: [78, 72], tall: [73, 58], say: 'One normal folder for each PC. Besides your files it holds a list with the fingerprint of every file that is proven to be there.', facts: ['No special format', 'You can read it without the kit'], file: 'app/engine/pcbackup.ps1', line: 150 }
];
const edges: { a: Id; b: Id; name: string }[] = [
  { a: 'bat', b: 'helper', name: 'starts' }, { a: 'helper', b: 'web', name: 'takes questions' }, { a: 'web', b: 'page', name: 'secret key' },
  { a: 'helper', b: 'engine', name: 'gives the job' }, { a: 'pc', b: 'engine', name: 'read' }, { a: 'engine', b: 'usb', name: 'copy, check' }
];
const tour: { at: Id; from?: Id; say: string }[] = [
  { at: 'page', say: 'You press Start backup. The page sends a short message with its secret key.' },
  { at: 'web', from: 'page', say: 'The web server checks the message at the door and puts it in a queue.' },
  { at: 'helper', from: 'web', say: 'The helper takes it from the queue and makes a job of it.' },
  { at: 'engine', from: 'helper', say: 'The engine looks fresh at the folders, plans, and starts to copy on its own thread.' },
  { at: 'pc', from: 'engine', say: 'It opens one of your files, for reading only.' },
  { at: 'usb', from: 'engine', say: 'The copy lands on the stick, is read back and compared, and gets its line in the list.' },
  { at: 'page', from: 'web', say: 'Meanwhile the page keeps asking how far it is, and the bar moves.' }
];

export function SystemMap() {
  const [id, setId] = useState<Id>('helper');
  const [step, setStep] = useState(-1);
  const [play, setPlay] = useState(false);
  const tall = useMedia('(max-width: 760px)');
  const calm = useCalm();
  const at = (n: Id) => { const x = nodes.find(k => k.id === n)!; return tall ? x.tall : x.wide; };
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => { if (step < tour.length - 1) setStep(step + 1); else setPlay(false); }, 2800);
    return () => clearTimeout(t);
  }, [play, step]);
  const t = step >= 0 ? tour[step] : null;
  const now = nodes.find(n => n.id === (t ? t.at : id))!;
  const hot = (e: { a: Id; b: Id }) => t?.from ? (e.a === t.from && e.b === t.at) || (e.b === t.from && e.a === t.at) : !t && (e.a === id || e.b === id);
  return (
    <div className="mapbox">
      <div className="map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {edges.map(e => { const [x1, y1] = at(e.a), [x2, y2] = at(e.b), back = t?.from === e.b; return <line key={e.a + e.b} className={hot(e) ? 'edge hot' : 'edge'} data-back={back || undefined} data-calm={calm || undefined} x1={x1} y1={y1} x2={x2} y2={y2} vectorEffect="non-scaling-stroke" />; })}
        </svg>
        {edges.map(e => { const [x1, y1] = at(e.a), [x2, y2] = at(e.b); return <span key={e.a + e.b} className="edgename" style={{ left: `${(x1 + x2) / 2}%`, top: `${(y1 + y2) / 2}%` }}>{e.name}</span>; })}
        {nodes.map(n => (
          <button key={n.id} className={`node n-${n.id}`} style={{ left: `${at(n.id)[0]}%`, top: `${at(n.id)[1]}%` }} aria-pressed={now.id === n.id} onClick={() => { setId(n.id); setStep(-1); setPlay(false); }}>
            <b>{n.name}</b><span>{n.kind}</span>
          </button>
        ))}
      </div>
      <div className="mapsay">
        <div aria-live="polite">
          <h3>{now.name}</h3>
          <p>{t ? t.say : now.say}</p>
          {!t && <ul>{now.facts.map(f => <li key={f}>{f}</li>)}</ul>}
          {!t && now.file && <p><a className="more" href={src(now.file, now.line)}>Read this part on GitHub</a></p>}
        </div>
        <button className="line" onClick={() => { if (play) { setPlay(false); } else { setStep(step >= 0 && step < tour.length - 1 ? step : 0); setPlay(true); } }}>{play ? 'Pause' : step > 0 && step < tour.length - 1 ? 'Go on' : 'Follow one press of the button'}</button>
      </div>
    </div>
  );
}
