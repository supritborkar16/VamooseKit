import { useState } from 'react';
import { src } from '../links';

type Kind = 'copy' | 'secret' | 'again' | 'cloud' | 'link' | 'junk';
const bins: Record<Kind, string> = { copy: 'Copied', secret: 'Left out: a secret', again: 'Skipped: can be made again', cloud: 'Skipped: only online', link: 'Skipped: only a link', junk: 'Ignored: Windows clutter' };
type F = { path: string; cloud?: boolean; link?: boolean; key?: boolean };
const samples: F[] = [
  { path: 'Documents\\thesis.docx' }, { path: 'Pictures\\beach 041.jpg' }, { path: 'code\\shop\\.env' }, { path: 'code\\shop\\node_modules\\react\\index.js' },
  { path: '.ssh\\id_ed25519', key: true }, { path: 'OneDrive\\old photos\\2014.jpg', cloud: true }, { path: 'AppData\\Local\\Example\\Cache\\data_1' }, { path: 'Documents\\my passwords.txt' },
  { path: 'Documents\\link to work', link: true }, { path: 'Pictures\\desktop.ini' }, { path: 'code\\shop\\.env.example' }, { path: 'keys\\server.pfx' }
];
const againDirs = ['node_modules', '__pycache__', '.cache', '.npm', '.nuget', '.gradle', '.tox', '.mypy_cache', '.pytest_cache', '.ruff_cache', '.next', '.nuxt', '.parcel-cache', '.turbo'];
const appCache = ['temp', 'cache', 'caches', 'code cache', 'gpucache', 'cacheddata', 'inetcache', 'shadercache', 'd3dscache', 'crashdumps', 'cachestorage', 'crashpad'];
const secretDirs = ['.gnupg', '.aws', '.azure'];
const secretFiles = ['.credentials.json', '.claude.json', 'auth.json', 'oauth_creds.json', '.git-credentials', '.netrc', '_netrc', '.npmrc', '.pypirc', 'login data', 'cookies', 'web data', 'key3.db', 'key4.db', 'logins.json', 'signons.sqlite', 'cookies.sqlite', 'credentials.db', 'access_tokens.db'];

/** The name rules of Scan() and Secret() in the engine, in the same order. */
export function judge(f: F): { kind: Kind; why: string } {
  const parts = f.path.split(/[\\/]/).filter(Boolean), name = (parts.at(-1) ?? '').toLowerCase(), dirs = parts.slice(0, -1).map(d => d.toLowerCase());
  if (f.link) return { kind: 'link', why: 'It is only a link to another place. Following links could copy things twice, or go round in circles.' };
  const inApp = dirs.indexOf('appdata');
  for (let i = 0; i < dirs.length; i++) {
    if (againDirs.includes(dirs[i]) || (inApp >= 0 && i > inApp && appCache.includes(dirs[i]))) return { kind: 'again', why: `Everything inside a folder called ${parts[i]} can be made or downloaded again.` };
    if (secretDirs.includes(dirs[i])) return { kind: 'secret', why: `The folder ${parts[i]} holds saved keys or passwords.` };
  }
  if (name === 'desktop.ini' || name === 'thumbs.db' || name.startsWith('~$')) return { kind: 'junk', why: 'Windows or Office made this file for itself, and makes it again.' };
  if (name === '.env' || (name.startsWith('.env.') && !/example|sample|template|dist$/.test(name))) return { kind: 'secret', why: 'This kind of file holds the keys and passwords of a project.' };
  if (secretFiles.includes(name)) return { kind: 'secret', why: 'Apps keep a saved sign-in or password under this name.' };
  if (/\.(ppk|pfx|p12)$/.test(name)) return { kind: 'secret', why: 'This kind of file is a private key.' };
  if (f.key) return { kind: 'secret', why: 'The name proves nothing, so the kit reads the start of this small file. It finds the words PRIVATE KEY.' };
  if (f.cloud) return { kind: 'cloud', why: 'The file is in OneDrive and not on this PC. Opening it would start a download, so the kit only reports it.' };
  if (/passw/.test(name)) return { kind: 'copy', why: 'Copied like any other document. The kit cannot know what you typed in your own files, so be careful with the stick.' };
  return { kind: 'copy', why: 'No rule stops it, so it goes on the list to be copied.' };
}

export function Sorter() {
  const [f, setF] = useState<F>(samples[2]);
  const [own, setOwn] = useState('');
  const v = judge(f);
  return (
    <div className="sorter">
      <div className="pile" role="group" aria-label="Files to try">
        {samples.map(s => <button key={s.path} aria-pressed={s === f} data-kind={judge(s).kind} onClick={() => { setF(s); setOwn(''); }}>{s.path}</button>)}
      </div>
      <div className="judge">
        <form onSubmit={e => e.preventDefault()}><label htmlFor="own">Or type a path of your own</label>
          <input id="own" type="text" value={own} spellCheck={false} autoComplete="off" placeholder="code\app\.env.local" onChange={e => { setOwn(e.target.value); if (e.target.value.trim()) setF({ path: e.target.value }); }} /></form>
        <div role="status" className="ruling" data-kind={v.kind}><p className="path">{f.path}</p><p className="bin">{bins[v.kind]}</p><p>{v.why}</p></div>
        <p className="soft small">A path you type is judged by its name only, here in your browser. The kit also looks inside small files. <a className="more" href={src('app/engine/pcbackup-engine.ps1', 109)}>See the rules</a></p>
      </div>
    </div>
  );
}
