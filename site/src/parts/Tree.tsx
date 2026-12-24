import { useState } from 'react';

type Item = { id: string; name: string; deep: number; dir?: boolean; say: string; body?: string };
const items: Item[] = [
  { id: 'top', name: 'ALEX-LAPTOP 2026-12-25 1830', deep: 0, dir: true, say: 'Named after the PC and the moment the backup was started. The next backup of the same PC goes into the same folder.' },
  { id: 'sum', name: 'Summary.txt', deep: 1, say: 'For people. What was saved, what was not and why. Its numbers are counted from the list on the drive, not from memory.', body: `Backup of ALEX-LAPTOP, user Alex

COMPLETE. Everything you chose is saved, and every
copy was read back and compared.

There is no password on this backup. Anyone who
finds this drive can read it.

SAVED
  ...
NOT CHOSEN
  ...
LEFT OUT ON PURPOSE: passwords, keys and sign-ins.` },
  { id: 'files', name: 'files', deep: 1, dir: true, say: 'Your files, in the same folders as on the PC. This is what you copy back.' },
  { id: 'doc', name: 'Documents', deep: 2, dir: true, say: 'One folder for each thing you saved, such as Documents, Desktop or Pictures. The files inside are plain copies: any PC can open them.' },
  { id: 'pic', name: 'Pictures', deep: 2, dir: true, say: 'Dates come along too. A photo from 2019 still says 2019.' },
  { id: 'apps', name: 'apps', deep: 1, dir: true, say: 'The list of your apps. When winget.json is in it, Windows can install most of them again.' },
  { id: 'tsv', name: 'files.tsv', deep: 1, say: 'For the kit. One line for each file that is proven to be there: which folder, its path, size, time, attributes and SHA-256 fingerprint. The fields are separated by tabs.', body: `S  Documents  thesis.docx      2411724  1341...  32  9f86d081884c7d65...
S  Documents  cv 2026.pdf       184320  1341...  32  60303ae22b998861...
S  Pictures   beach 041.jpg    3145728  1341...  32  fd61a03af4f77d87...
D  Documents  empty folder` },
  { id: 'json', name: 'backup.json', deep: 1, say: 'For the kit. Which PC and user it came from, what you chose, and where every folder belongs. If a backup was cut off, it says so here.', body: `{
  "kind": "pc-backup",
  "version": 1,
  "pc": "ALEX-LAPTOP",
  "user": "Alex",
  "state": "done",
  "chosen": ["apps", "settings", "documents"],
  "parts": [ ... ]
}` }
];

/** What is in a backup folder. */
export function Tree() {
  const [id, setId] = useState('sum');
  const it = items.find(i => i.id === id)!;
  return (
    <div className="tree">
      <ul aria-label="A backup folder">
        {items.map(i => <li key={i.id} style={{ paddingLeft: `${i.deep * 26}px` }}><button aria-pressed={i.id === id} onClick={() => setId(i.id)}><i className={i.dir ? 'fdir' : 'fpage'} />{i.name}</button></li>)}
      </ul>
      <div className="peek" aria-live="polite"><h3>{it.name}</h3><p>{it.say}</p>{it.body && <><pre>{it.body}</pre><p className="soft small">A shortened example.</p></>}</div>
    </div>
  );
}
