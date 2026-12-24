import { useState, type CSSProperties } from 'react';
import { useMedia } from '../hooks';
import choose from '../../../docs/choose.png';

/** Parts of docs/choose.png, in its own pixels: left, top, width, height. A new screenshot needs new numbers. */
const W = 1920, H = 1290;
const spots: { name: string; say: string; at: [number, number, number, number]; right?: boolean }[] = [
  { name: 'Quick choices', say: 'One press ticks the right rows for you. Everything is the safe choice before a reset.', at: [60, 251, 1158, 73] },
  { name: 'Search', say: 'Something missing? Find any file or folder on the PC and add it.', at: [60, 405, 1158, 70] },
  { name: 'One row, one thing to save', say: 'Tick it or leave it. You see its size, how long it takes and whether it was saved before.', at: [48, 736, 1182, 127] },
  { name: 'Saving to', say: 'Check this first. It should name your USB drive, not C:.', at: [1322, 185, 518, 92], right: true },
  { name: 'The time', say: 'Worked out from your files and the speed of your own stick, before you start.', at: [1322, 296, 518, 134], right: true },
  { name: 'Room on the drive', say: 'How full the stick will be afterwards. The kit always keeps 100 MB free.', at: [1322, 444, 518, 196], right: true },
  { name: 'Start backup', say: 'The only button you need. Each file is copied, read back and compared.', at: [1322, 816, 518, 100], right: true }
];
const pc = (n: number, of: number) => `${n / of * 100}%`;

export function AppTour() {
  const [on, setOn] = useState(-1), mouse = useMedia('(hover: hover)');
  return (
    <>
      <p className="tourhint">{mouse ? 'Point at' : 'Tap'} a part of the app to see what it does.</p>
      <div className="tour" onPointerLeave={() => setOn(-1)} onKeyDown={e => e.key === 'Escape' && setOn(-1)}>
        <img src={choose} width={W} height={H} alt="The real app: a list of what can be saved from the PC, and a panel with the time, the size and a red Start backup button." />
        {spots.map((s, i) => {
          const [x, y, w, h] = s.at, place: CSSProperties = { left: pc(x, W), top: pc(y, H), width: pc(w, W), height: pc(h, H) };
          return (
            <button key={s.name} type="button" className="spot" style={place} data-on={i === on || undefined} data-right={s.right} aria-label={s.name} aria-describedby={`spot${i}`}
              onPointerEnter={() => setOn(i)} onClick={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(o => o === i ? -1 : o)}>
              <span className="spottip" id={`spot${i}`}><b>{s.name}</b>{s.say}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
