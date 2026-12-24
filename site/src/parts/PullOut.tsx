import { useEffect, useRef, useState } from 'react';
import { src } from '../links';

const N = 40;
type S = 'wait' | 'now' | 'made' | 'kept' | 'changed';
/** A backup you can interrupt. The rule is Kept() in the engine: same size, same time, and really there. */
export function PullOut() {
  const [cells, setCells] = useState<S[]>(() => Array(N).fill('wait'));
  const [run, setRun] = useState(false), [inn, setIn] = useState(true);
  const [listed, setListed] = useState<boolean[]>(() => Array(N).fill(false));
  const [say, setSay] = useState('40 files are waiting. Start the backup, then pull the stick out halfway.');
  const at = useRef(0), count = useRef({ made: 0, kept: 0 });

  useEffect(() => {
    if (!run) return;
    const i = at.current;
    if (i >= N) {
      const { made, kept } = count.current; setRun(false);
      setSay(kept ? `Done. ${made} copied, ${kept} were there already and took almost no time.` : `Done. All ${made} files are copied and checked. Now change three of them and run it again.`); return;
    }
    if (listed[i]) { const t = setTimeout(() => { count.current.kept++; at.current++; setCells(c => c.with(i, 'kept')); }, 18); return () => clearTimeout(t); }
    setCells(c => c[i] === 'now' ? c : c.with(i, 'now'));
    const t = setTimeout(() => { count.current.made++; at.current++; setListed(l => l.with(i, true)); setCells(c => c.with(i, 'made')); }, 170);
    return () => clearTimeout(t);
  }, [run, cells, listed]);

  const start = () => { at.current = 0; count.current = { made: 0, kept: 0 }; setCells(c => c.map(() => 'wait' as S)); setSay(listed.some(Boolean) ? 'It reads the list first and skips every file that is on it.' : 'Copying. Each file gets its line in the list when it is proven.'); setRun(true); };
  const pull = () => { setRun(false); setIn(false); setCells(c => c.map(s => s === 'now' ? 'wait' : s)); setSay(`The stick is out. ${listed.filter(Boolean).length} files are on the list and safe. The one being copied had only a temporary name, so it does not count.`); };
  const change = () => { const pick = [4, 17, 31]; setListed(l => l.map((v, i) => pick.includes(i) ? false : v)); setCells(c => c.map((s, i) => pick.includes(i) ? 'changed' : s)); setSay('You worked on three files, so their time or size is different now. Start again: only those three are copied.'); };
  const full = listed.every(Boolean);
  return (
    <div className="pullout">
      <div className="cells" data-out={!inn || undefined} role="img" aria-label={`${listed.filter(Boolean).length} of ${N} files are on the list`}>{cells.map((s, i) => <i key={i} data-s={s} />)}</div>
      <p className="legend"><span><i data-s="made" />Copied now</span><span><i data-s="kept" />There already</span><span><i data-s="now" />Being copied</span><span><i data-s="changed" />Changed on the PC</span></p>
      <p className="sayline" role="status">{say}</p>
      <p className="actions">
        {inn ? <button className="go hot" disabled={run} onClick={start}>{listed.some(Boolean) ? 'Start again' : 'Start backup'}</button> : <button className="go hot" onClick={() => { setIn(true); setSay('Back in. Press Start again.'); }}>Plug it in again</button>}
        <button className="line" disabled={!run} onClick={pull}>Pull the stick out</button>
        <button className="line" disabled={run || !full || !inn} onClick={change}>Change three files</button>
      </p>
      <p className="soft small">Good to know: the list is pushed to the stick every second and a half at most. Files from that last moment may be copied once more. <a className="more" href={src('app/engine/pcbackup-engine.ps1', 330)}>See the real loop</a></p>
    </div>
  );
}
