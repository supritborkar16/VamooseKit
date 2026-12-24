import { useState } from 'react';
import CountUp from '../components/CountUp';
import { size, seconds, time, useCalm, useHash, useMedia } from '../hooks';
import { REPO, ZIP } from '../links';
import { GitHubIcon, Mark } from '../shell';
import Magnet from '../components/Magnet';
import PixelTrail from '../components/PixelTrail';
import SpotlightCard from '../components/SpotlightCard';
import choose from '../../../docs/choose.png';

const drives = [
  { name: '32 GB', real: 30 * 2 ** 30 }, { name: '64 GB', real: 60 * 2 ** 30 }, { name: '128 GB', real: 119 * 2 ** 30 },
  { name: '256 GB', real: 238 * 2 ** 30 }, { name: '1 TB', real: 931 * 2 ** 30 }
];

function DriveSize() {
  const [i, setI] = useState(2);
  const d = drives[i], room = d.real - 100 * 2 ** 20, photos = Math.floor(room / 3e6 / 1000) * 1000;
  return (
    <div className="drivesize">
      <div className="picks" role="group" aria-label="Size of your drive">
        {drives.map((x, k) => <button key={x.name} aria-pressed={k === i} onClick={() => setI(k)}>{x.name}</button>)}
      </div>
      <div className="stickscale" aria-hidden="true"><span className="scaletip" /><span className="scalebody" style={{ width: `${28 + i * 18}%` }}>{d.name}</span></div>
      <p className="hugeline"><CountUp key={i} to={photos} from={0} duration={0.6} trigger="load" separator="," /> <span>photos of 3 MB, about</span></p>
      <p className="soft">Filling all {size(room)} takes about {time(seconds(room, photos))} on a usual stick. Later backups only copy what is new or changed. These are estimates: 25 MB a second, plus a moment for each file.</p>
    </div>
  );
}

function OneByte() {
  const [flip, setFlip] = useState(false);
  const text = 'Dear grandma, the recipe is on page 41.';
  const a = useHash(text), b = useHash(text, flip ? 37 : -1);
  const bad = a !== b;
  return (
    <div className="onebyte" data-bad={bad || undefined}>
      <div><h3>On your PC</h3><p className="letter">{text}</p><code className="hash">{a}</code></div>
      <div><h3>On the stick</h3><p className="letter">{flip ? <>Dear grandma, the recipe is on page 4<mark>0</mark>.</> : text}</p>
        <code className="hash">{[...b].map((c, i) => c === a[i] ? c : <b key={i}>{c}</b>)}</code></div>
      <p className="verdict" role="status">{bad ? 'The fingerprints differ, so this copy is not accepted.' : 'The fingerprints are the same, so the copy is good.'}</p>
      <button className="line" onClick={() => setFlip(!flip)}>{flip ? 'Repair the copy' : 'Damage one bit of the copy'}</button>
    </div>
  );
}

/** The real app on a red ground. Squares follow the pointer, like files on their way. */
function Product() {
  const calm = useCalm(), mouse = useMedia('(hover: hover) and (pointer: fine)');
  return (
    <div className="ground">
      {!calm && mouse && <PixelTrail className="trail" style={{ position: "absolute", inset: 0 }} gridSize={46} trailSize={0.06} maxAge={420} color="#7d0a14" gooeyFilter={null} shine={0} glow={0} />}
      <img src={choose} width="1920" height="1290" alt="The real app: a list of what can be saved from the PC, and a panel with the time, the size and a red Start backup button." />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Back up your PC <br />before you reset it.</h1>
        <p className="lead">VamooseKit is free, runs from any USB drive, and checks every file it copies.</p>
        <div className="actions">
          <Magnet padding={50} magnetStrength={6}><a className="go" href="./get-started.html">Get the kit</a></Magnet>
          <a className="line" href={REPO}><GitHubIcon />View on GitHub</a>
        </div>
        <Product />
      </section>

      <section className="wrap once">
        <h2>Set it up once. After that it is three moves.</h2>
        <p className="lead">Download the ZIP, extract it and copy the folder to your USB drive. That is the whole setup: nothing is installed on the PC, and there is no account.</p>
        <ol className="moves">
          <li><b>Plug in</b><span>Any Windows 10 or 11 PC that allows scripts.</span></li>
          <li><b>Double-click</b><span>Open USB Kit, in the folder on the drive.</span></li>
          <li><b>Press Start backup</b><span>It copies, checks and tells you what is safe.</span></li>
        </ol>
        <p><a className="more" href="./how-it-works.html">See what each choice saves</a></p>
      </section>

      <section className="inkband">
        <div className="wrap">
          <h2>It does not trust the copy. It checks it.</h2>
          <p className="lead">Every file gets a fingerprint. The copy is read back from the stick and must have the same one. Try it: these are real SHA-256 fingerprints, made in your browser.</p>
          <OneByte />
          <p><a className="more" href="./architecture.html">Follow one file through the whole kit</a></p>
        </div>
      </section>

      <section className="wrap">
        <h2>How much fits?</h2>
        <p className="lead">As much as your drive can hold. The kit only keeps 100 MB free.</p>
        <DriveSize />
      </section>

      <section className="wrap honest">
        <h2>Know this before you rely on it</h2>
        <dl>
          <div><dt>No password on the backup</dt><dd>Anyone who holds the stick can read it. Keep it somewhere safe.</dd></div>
          <div><dt>No restore button yet</dt><dd>A backup is a normal folder. You copy files back by hand, on any PC.</dd></div>
          <div><dt>One version of each file</dt><dd>A changed file takes the place of its older copy.</dd></div>
          <div><dt>Not Windows or your programs</dt><dd>You get a list of your apps, and Windows can install most of them again from it.</dd></div>
        </dl>
      </section>

      <section className="wrap doors">
        <h2>Look inside</h2>
        <a className="big" href="./architecture.html"><SpotlightCard className="door" spotlightColor="#ff9aa0" spotlightSize={420} intensity={0.35}><Mark /><b>Architecture</b><span>Every part of the kit, drawn so you can press it, break it and pull the plug.</span></SpotlightCard></a>
        <a href="./watch.html"><SpotlightCard className="door" spotlightColor="#ef3340" intensity={0.3}><b>Watch</b><span>Six videos about fingerprints, flash memory and backups.</span></SpotlightCard></a>
        <a href={REPO}><SpotlightCard className="door" spotlightColor="#ef3340" intensity={0.3}><b>Read the code</b><span>PowerShell and a little C#. MIT license.</span></SpotlightCard></a>
      </section>

      <section className="redband">
        <div className="wrap"><h2>Do it before you need it.</h2><p className="actions"><a className="paper" href={ZIP}>Download the ZIP</a><a className="ghost" href="./get-started.html">Follow the checklist</a></p></div>
      </section>
    </>
  );
}
