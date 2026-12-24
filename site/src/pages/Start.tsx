import { useEffect, useState } from 'react';
import { REPO, ZIP } from '../links';
import { GitHubIcon } from '../shell';

const steps: { name: string; text: string; see: string }[] = [
  { name: 'Download the kit', text: 'Press Download the ZIP above. Or on GitHub, press the green Code button and choose Download ZIP.', see: 'A ZIP file in your Downloads folder.' },
  { name: 'Extract it', text: 'Right-click the ZIP and choose Extract All.', see: 'A normal folder with Open VamooseKit in it.' },
  { name: 'Copy the folder to your USB stick', text: 'Any USB stick or external drive with room for your files. The kit is under 1 MB.', see: 'The folder on the stick, with app, START HERE and Open VamooseKit inside.' },
  { name: 'Double-click Open VamooseKit', text: 'If Windows shows a warning, that is because the file came from the internet. Choose More info, then Run anyway.', see: 'A page in your browser, and a small helper window. Leave that window open.' },
  { name: 'Check where it saves', text: 'Look under Saving to. If it says C:, press Change and choose your stick. A copy on C: is lost together with the PC.', see: 'The name of your stick.' },
  { name: 'Press Everything, then Start backup', text: 'Little room? Press Essentials and tick your own folders, such as Documents. Keep the lid open and the charger connected.', see: 'A bar that fills, and the name of the file it is copying.' },
  { name: 'Read the result and eject', text: 'Open a few files from the stick to be sure. Press Finish, then eject the drive.', see: 'A list called Safely copied.' }
];
const KEY = 'vamoosekit-steps';

function Checklist() {
  const [done, setDone] = useState(() => { try { return Math.max(0, Math.min(steps.length, Number(localStorage.getItem(KEY)) || 0)); } catch { return 0; } });
  useEffect(() => { try { localStorage.setItem(KEY, String(done)); } catch { /* private window */ } }, [done]);
  return (
    <div className="check">
      <p className="soft" role="status">{done === steps.length ? 'All done. Your files are in two places now.' : `${done} of ${steps.length} done. This browser remembers where you are.`}</p>
      <div className="meter"><i style={{ width: `${done / steps.length * 100}%` }} /></div>
      <ol>
        {steps.map((s, i) => (
          <li key={s.name} data-done={i < done || undefined} data-now={i === done || undefined}>
            <h3>{s.name}</h3>
            {i >= done && <><p>{s.text}</p><p className="soft">You should see: {s.see}</p></>}
            {i === done && <button className="go" onClick={() => setDone(i + 1)}>{i === steps.length - 1 ? 'Finish' : 'Done, next step'}</button>}
          </li>
        ))}
      </ol>
      {done > 0 && <button className="line" onClick={() => setDone(0)}>Start the list again</button>}
    </div>
  );
}

const help: [string, string][] = [
  ['Nothing opens when I double-click', 'Some school and work PCs do not allow scripts, and the kit cannot run there. Use another PC.'],
  ['It says “only in the cloud”', 'Those files are in OneDrive and not on this PC. In File Explorer, right-click the folder and choose “Always keep on this device”. When it has downloaded, start the backup again.'],
  ['It does not fit on the drive', 'Press “Keep only what fits”, or switch off big rows such as Downloads and Videos. A bigger drive also works.'],
  ['One file is bigger than 4 GB', 'A drive with the FAT32 format cannot hold such files. Use exFAT or NTFS. Formatting erases a drive, so do it before you put anything on it.'],
  ['I pulled the stick out too early', 'Plug it in and start again. What was saved stays saved, and it goes on from there.'],
  ['The page says the helper does not answer', 'The small window was closed. Double-click Open VamooseKit again.'],
  ['Does it start by itself when I plug the stick in?', 'No. Windows does not let a USB stick start programs on its own, which protects you from bad ones. The double-click is the one thing it needs from you.'],
  ['Does it work on a Mac, on Linux or on a phone?', 'No. Backups are made on Windows 10 or 11, and it was tested on Windows 11. The backup itself is a normal folder that other computers can read.']
];

export default function Start() {
  return (
    <>
      <section className="wrap pagetop"><h1>Get it onto your stick</h1><p className="lead">Free, under 1 MB, nothing to install. You need a Windows PC and a USB stick.</p>
        <p className="actions"><a className="go" href={ZIP}>Download the ZIP</a><a className="line" href={REPO}><GitHubIcon />Open on GitHub</a></p></section>
      <section className="wrap split"><div><h2>Your first backup</h2><p>Do one step, press the button under it, and go to the next.</p></div><Checklist /></section>
      <section className="tint"><div className="wrap split"><div><h2>What you need</h2></div>
        <dl className="needs">
          <div><dt>PC</dt><dd>Windows 10 or 11</dd></div><div><dt>Drive</dt><dd>Any USB stick or external drive with room for your files</dd></div>
          <div><dt>Browser</dt><dd>Any modern one, such as Edge, which comes with Windows</dd></div><div><dt>Internet</dt><dd>Only to download the kit. Backing up works offline</dd></div>
        </dl></div></section>
      <section className="wrap split"><div><h2>If something is wrong</h2><p>Not in the list? <a className="more" href={`${REPO}/issues`}>Ask on GitHub</a></p></div>
        <div className="faq">{help.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    </>
  );
}
