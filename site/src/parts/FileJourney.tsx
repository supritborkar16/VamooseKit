import { useEffect, useRef, useState } from 'react';
import DecryptedText from '../components/DecryptedText';
import { useCalm, useHash } from '../hooks';
import { src } from '../links';

const steps = [
  { name: 'Read', text: 'The engine opens your file for reading only and takes it in blocks of 1 MB. Other programs can go on using it.', code: 'Open(from, read only)' },
  { name: 'Fingerprint', text: 'Each block goes through SHA-256 on its way. At the end there is one fingerprint of 64 characters for the whole file. Change one bit and it looks completely different.', code: 'sha.TransformBlock(block)' },
  { name: 'Write', text: 'The same blocks go to the stick, but under a temporary name: ~copying.tmp. A half-written file can never look like a finished one.', code: 'fo.Write(block)' },
  { name: 'Push it out', text: 'Windows likes to keep writes in memory for a while. The kit tells it to really put them on the stick now. Then it checks that your original did not change in the meantime.', code: 'fo.Flush(true)' },
  { name: 'Read it back', text: 'Now the copy is read again, past the memory of Windows, so the bytes really come from the stick. An ordinary copy does not do this. It costs time, and it is how a failing stick gets caught.', code: 'Read(copy, raw: true)' },
  { name: 'Compare', text: 'The copy gets a fingerprint of its own. The two must be the same. If they are not, the temporary file is thrown away and the kit tries once more.', code: 'if (copy != original) again' },
  { name: 'Name and note it', text: 'Only now does the file get its real name, and only then a line in files.tsv. So a line in that list means one thing: this file is really there.', code: 'Move(tmp, name); log.Write(line)' }
];

/** One file, seven steps. Scroll it, press a step, change the text or damage the copy. */
export function FileJourney() {
  const [at, setAt] = useState(0);
  const [text, setText] = useState('Dear grandma, here is the photo from the beach.');
  const [hurt, setHurt] = useState(false);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const calm = useCalm();
  const a = useHash(text), b = useHash(text, hurt ? 3 : -1), same = a === b;

  useEffect(() => {
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: '-55% 0px -40% 0px' });
    refs.current.forEach(r => r && o.observe(r)); return () => o.disconnect();
  }, []);
  const go = (i: number) => refs.current[i]?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  const bits = [...text.padEnd(24, ' ')].slice(0, 24);
  const named = at === 6 && same;
  return (
    <div className="journey">
      <div className="stage" data-at={at}>
        <div className="scrub" role="group" aria-label="Steps">{steps.map((s, i) => <button key={s.name} aria-pressed={i === at} data-past={i < at || undefined} onClick={() => go(i)}><span>{s.name}</span></button>)}</div>
        <div className="lanes">
          <div className="lane">
            <h3>On your PC</h3><p className="fname">letter.txt</p>
            <div className="blocks" data-lit={at === 0 || at === 1 || undefined}>{bits.map((c, i) => <i key={i} style={{ transitionDelay: `${i * 18}ms` }}>{c}</i>)}</div>
            <code className="hash" data-show={at >= 1 || undefined}>{at === 1 && a ? <DecryptedText key={a} text={a} animateOn="view" speed={30} characters="0123456789abcdef" /> : a}</code>
          </div>
          <div className="lane">
            <h3>On the stick</h3><p className="fname">{at < 2 ? 'nothing yet' : named ? 'letter.txt' : at === 6 ? 'removed again' : '~copying.tmp'}</p>
            <div className="blocks" data-empty={at < 2 || (at === 6 && !same) || undefined} data-lit={at === 2 || at === 4 || undefined}>{bits.map((c, i) => <i key={i} data-hurt={(hurt && i === 3) || undefined} style={{ transitionDelay: `${i * 18}ms` }}>{hurt && i === 3 ? String.fromCharCode(c.charCodeAt(0) ^ 1) : c}</i>)}</div>
            <code className="hash" data-show={at >= 4 || undefined}>{[...b].map((c, i) => c === a[i] ? c : <b key={i}>{c}</b>)}</code>
          </div>
        </div>
        <p className="stagesay" role="status" data-bad={(at >= 5 && !same) || undefined} data-ok={(at >= 5 && same) || undefined}>
          {at < 5 ? <code>{steps[at].code}</code> : at === 5 ? (same ? 'The same. The copy is good.' : 'Not the same. Throw it away, try once more.') : same ? <code>S  Documents  letter.txt  {new TextEncoder().encode(text).length}  …  {a.slice(0, 10)}…</code> : 'Failed twice: no line in the list. It goes in the report as not saved.'}
        </p>
        <div className="tools">
          <label htmlFor="letter">Text in the file</label><input id="letter" type="text" maxLength={80} value={text} onChange={e => setText(e.target.value || ' ')} />
          <label className="tick"><input type="checkbox" checked={hurt} onChange={e => setHurt(e.target.checked)} />The stick damages one bit</label>
        </div>
      </div>
      <ol className="tale">
        {steps.map((s, i) => <li key={s.name} data-i={i} data-on={i === at || undefined} ref={r => { refs.current[i] = r; }}><h3>{s.name}</h3><p>{s.text}</p>{i === 5 && <p className="soft">Tick “The stick damages one bit” to see it fail.</p>}{i === 6 && <p><a className="more" href={src('app/engine/pcbackup-engine.ps1', 270)}>Read the real CopyOne</a></p>}</li>)}
      </ol>
    </div>
  );
}
