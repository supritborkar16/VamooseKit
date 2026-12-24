import { useState } from 'react';
import { seconds, size, time } from '../hooks';
import { src } from '../links';

const loads = [
  { name: '4 long videos', n: 4, b: 10 * 2 ** 30 }, { name: '3,400 photos', n: 3400, b: 10 * 2 ** 30 }, { name: '60,000 tiny files', n: 60000, b: 10 * 2 ** 30 }
];
export function PlanLab() {
  const [speed, setSpeed] = useState(25), [each, setEach] = useState(30);
  const all = loads.map(l => ({ ...l, copy: l.b / (speed * 1e6), per: l.n * each / 1000, sum: seconds(l.b, l.n, speed * 1e6, each / 1000) }));
  const max = Math.max(...all.map(l => l.sum));
  return (
    <div className="planlab">
      <div className="sliders">
        <label>Speed of the stick <b>{speed} MB each second</b><input type="range" min="5" max="200" step="5" value={speed} onChange={e => setSpeed(+e.target.value)} /></label>
        <label>Extra time for each file <b>{(each / 1000).toFixed(3)} sec</b><input type="range" min="2" max="100" step="1" value={each} onChange={e => setEach(+e.target.value)} /></label>
        <p className="soft small">It starts at the kit’s own values for a usual stick. <a className="more" href={src('app/engine/pcbackup-engine.ps1', 308)}>See how it measures</a></p>
      </div>
      <div className="loads">
        {all.map(l => (
          <div key={l.name}><p><b>{l.name}</b><span className="num">{time(l.sum)}</span></p>
            <div className="twobar" role="img" aria-label={`${time(l.copy)} moving the data, ${l.per < 1 ? 'under a second' : time(l.per)} for the files themselves`}><i style={{ width: `${l.copy / max * 100}%` }} /><i className="per" style={{ width: `${l.per / max * 100}%` }} /></div></div>
        ))}
        <p className="legend"><span><i />Moving the data</span><span><i className="per" />Opening, closing and checking each file</span></p>
        <p>All three are {size(loads[0].b)}. Only the number of files differs.</p>
      </div>
    </div>
  );
}
