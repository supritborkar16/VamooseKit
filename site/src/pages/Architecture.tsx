import { useEffect } from 'react';
import ShapeGrid from '../components/ShapeGrid';
import { useCalm } from '../hooks';
import { REPO, src } from '../links';
import { DoorLab } from '../parts/DoorLab';
import { FileJourney } from '../parts/FileJourney';
import { PlanLab } from '../parts/PlanLab';
import { PullOut } from '../parts/PullOut';
import { Sorter } from '../parts/Sorter';
import { SystemMap } from '../parts/SystemMap';
import { Term } from '../parts/Term';
import { Tree } from '../parts/Tree';

const toc = [['map', 'The parts'], ['start', 'Starting up'], ['door', 'The door'], ['scan', 'Looking'], ['plan', 'Planning'], ['file', 'One file'], ['pull', 'Pulling the plug'], ['folder', 'The result'], ['limits', 'Limits']];

export default function Architecture() {
  const calm = useCalm();
  // The page is drawn after the address is read, so go to the part that was asked for by hand.
  useEffect(() => { const h = location.hash.slice(1); if (h) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView()); }, []);
  return (
    <>
      <section className="archtop"><div className="field" aria-hidden="true"><ShapeGrid cellSize={44} speed={0.25} paused={calm} direction="up" lineColor="#23201e" hoverColor="#ef3340" hoverFillColor="#ef3340" fillOpacity={0.9} glow={0} trail={0.8} fade={0} intro={!calm} /></div><div className="wrap">
        <h1>Inside VamooseKit</h1>
        <p className="lead">What happens between your double-click and “Safely copied”. Every drawing here works: press it, change it, break it.</p>
        <nav className="toc" aria-label="Parts of this page">{toc.map(([id, n]) => <a key={id} href={`#${id}`}>{n}</a>)}</nav>
      </div></section>

      <section className="wrap" id="map">
        <h2>Seven parts, one rule</h2>
        <p className="lead">The page asks, the helper decides, the engine does the work. No part does another one’s job. Press a part to see what it is for.</p>
        <SystemMap />
      </section>

      <section className="tint" id="start"><div className="wrap split">
        <div><h2>From double-click to page</h2><p>This takes a few seconds. There is no setup program, because everything it needs is already in Windows.</p><p><a className="more" href={src('app/helper.ps1', 33)}>Read helper.ps1</a></p></div>
        <ol className="chain">
          <li><b>One at a time</b><p>The helper takes a lock with the name of its folder. If the kit is open already, it only shows that page again. Two helpers writing one backup would be trouble.</p></li>
          <li><b>Build the engine</b><p>The engine is <Term of="csharp">C#</Term> source text inside a script. Windows compiles it on your PC, so there is no mystery .exe on the stick. You can read every line that runs.</p></li>
          <li><b>Open a door for one PC</b><p>The web server takes <Term of="port">port</Term> 47810 on <Term of="localhost">localhost</Term>, or the next free one. It makes a secret key from 24 random bytes.</p></li>
          <li><b>Show the page</b><p>Your browser opens an address that ends in # and the key. The page is just files from the stick.</p></li>
          <li><b>Go round</b><p>From now on the helper answers questions and does the next small piece of work, a few times a second. That is why the page stays quick while it copies.</p></li>
        </ol>
      </div></section>

      <section className="wrap" id="door">
        <h2>Why another website cannot press your button</h2>
        <p className="lead">A page that can read your files is worth protecting. Tick a box to play the intruder and see where you are stopped.</p>
        <DoorLab />
      </section>

      <section className="tint" id="scan"><div className="wrap">
        <h2>Looking: what comes along?</h2>
        <p className="lead">The engine walks through each folder and gives every file a verdict. The first rule that fits wins. Press a file, or type one.</p>
        <Sorter />
        <div className="asides"><p><b>No file twice.</b> If you tick a folder and also something inside it, the engine sees that the wider row has every file and copies it once.</p><p><b>Long paths are fine.</b> It asks Windows in a way that has no 260 character limit, so deep folders come along too.</p></div>
      </div></section>

      <section className="wrap" id="plan">
        <h2>Planning: why small files are slow</h2>
        <p className="lead">Before the first copy the kit tries out your stick: up to 16 MB in one go, then up to 20 tiny files, each read back again. Two numbers come out, and they explain almost every backup time.</p>
        <PlanLab />
        <p className="formula"><span>Time</span> = <span>size ÷ speed</span> + <span>number of files × time for each file</span></p>
        <p>Then it checks the room. Each file is rounded up to 64 KB, because drives hand out space in chunks, and 100 MB must stay free. If it does not fit, it says how much is too much and copies nothing of that part.</p>
      </section>

      <section className="inkband" id="file"><div className="wrap">
        <h2>Follow one file</h2>
        <p className="lead">This is the heart of the kit. Each file goes through the same seven steps, and the order is what makes it safe. Scroll, or press a step.</p>
        <FileJourney />
      </div></section>

      <section className="wrap" id="pull">
        <h2>Pull the plug</h2>
        <p className="lead">Sticks get pulled out and laptops run empty. So the kit treats being cut off as normal. Try it.</p>
        <PullOut />
        <div className="asides"><p><b>The list is the memory.</b> files.tsv only grows at the end, one line for each proven file. A line that was cut off halfway is not whole, so it is ignored.</p><p><b>Three questions decide a skip.</b> Same size? Same time? Is the copy really there, with that size? Three times yes, and the file is skipped.</p></div>
      </section>

      <section className="tint" id="folder"><div className="wrap">
        <h2>What ends up on the stick</h2>
        <p className="lead">After the last file the engine goes over the list once more and looks for every file on the stick. Then it writes the report. The result is a folder you can read without the kit.</p>
        <Tree />
      </div></section>

      <section className="wrap split" id="limits">
        <div><h2>What this design does not do</h2><p>Every design chooses. These are the prices of this one.</p></div>
        <dl className="needs">
          <div><dt>It does not <Term of="encrypt">encrypt</Term></dt><dd>You can open a backup on any PC without a program or a password. So can anyone who finds the stick.</dd></div>
          <div><dt>It keeps no history</dt><dd>One copy of each file, the latest. If a file was already broken when you backed up, the broken one is saved.</dd></div>
          <div><dt>It does not watch the old copies</dt><dd>A copy is compared with the original when it is made. Later runs only look whether it is still there with the right size.</dd></div>
          <div><dt>It is one stick</dt><dd>Sticks fail and get lost. Keep a second copy somewhere else for what you cannot replace. <a className="more" href="./watch.html">See the video on 3-2-1</a></dd></div>
        </dl>
      </section>

      <section className="redband"><div className="wrap"><h2>All of it is open.</h2><p className="actions"><a className="paper" href={REPO}>Read the code on GitHub</a><a className="ghost" href="./get-started.html">Get the kit</a></p></div></section>
    </>
  );
}
