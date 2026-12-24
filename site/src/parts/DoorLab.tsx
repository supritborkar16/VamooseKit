import { useState } from 'react';
import { src } from '../links';

/** The same order of checks as Answer() in app/web.ps1. */
export function DoorLab() {
  const [far, setFar] = useState(false), [key, setKey] = useState(true), [site, setSite] = useState(false);
  const checks = [
    { q: 'Does it come from this PC?', ok: !far, no: 'Only this PC can open the kit.' },
    { q: 'Does it know today’s secret key?', ok: key, no: 'This page is from an earlier start. Open the kit again.' },
    { q: 'Was it sent by the kit’s own page?', ok: !site, no: 'This page is from an earlier start. Open the kit again.' }
  ];
  const stop = checks.findIndex(c => !c.ok);
  return (
    <div className="door-lab">
      <fieldset className="switches"><legend>Someone sends “Start backup”</legend>
        <label><input type="checkbox" checked={far} onChange={e => setFar(e.target.checked)} />It comes from another PC on the Wi-Fi</label>
        <label><input type="checkbox" checked={!key} onChange={e => setKey(!e.target.checked)} />It does not know the secret key</label>
        <label><input type="checkbox" checked={site} onChange={e => setSite(e.target.checked)} />Another website in your browser sends it</label>
      </fieldset>
      <ol className="gates">
        {checks.map((c, i) => <li key={c.q} data-state={stop < 0 || i < stop ? 'yes' : i === stop ? 'no' : 'idle'}><span>{c.q}</span><b>{stop < 0 || i < stop ? 'Yes' : i === stop ? 'No, stop' : 'Not reached'}</b></li>)}
      </ol>
      <p className="answer" data-bad={stop >= 0 || undefined} role="status"><b>{stop < 0 ? '200, goes in the queue' : '403, turned away'}</b><span>{stop < 0 ? 'The helper will pick it up in a moment.' : `“${checks[stop].no}”`}</span></p>
      <p className="soft small">The key sits after the # in the address of the page. Browsers never send that part over the network. <a className="more" href={src('app/web.ps1', 32)}>See the real checks</a></p>
    </div>
  );
}
