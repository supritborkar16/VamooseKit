import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

const meaning = {
  fingerprint: 'A short code worked out from everything in a file. Change anything in the file and the code changes too.',
  sha256: 'The recipe for the fingerprint. It always gives 64 characters, for a note or for a film.',
  key: 'A small file that works like a password, for example to sign in to a server.',
  cache: 'Copies an app keeps to be faster. It makes them again when they are gone.',
  modules: 'Code that programmers download for a project. One command brings it back.',
  onedrive: 'Microsoft’s online storage. A file can show up on your PC while it is only on the internet.',
  csharp: 'A programming language from Microsoft. Windows can turn it into a running program by itself.',
  localhost: 'An address that means “this same PC”. Other computers cannot reach it.',
  port: 'A numbered door on your PC. Each program that listens has its own.',
  encrypt: 'To scramble files so that only someone with the password can read them.'
};

/** A word you can point at, tap or tab to, to see what it means. */
export function Term({ of, children }: { of: keyof typeof meaning; children: ReactNode }) {
  const [open, setOpen] = useState(false), [shift, setShift] = useState(0);
  const box = useRef<HTMLSpanElement>(null), tip = useRef<HTMLSpanElement>(null), id = useId();
  useLayoutEffect(() => {      // keep it inside the window
    if (!open || !tip.current || !box.current) return;
    const word = box.current.getBoundingClientRect(), half = tip.current.offsetWidth / 2, mid = word.left + word.width / 2;
    setShift(Math.max(16 + half - mid, Math.min(0, document.documentElement.clientWidth - 16 - half - mid)));
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', out); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <span className="term" ref={box} onPointerEnter={e => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={e => e.pointerType === 'mouse' && setOpen(false)}>
      <button type="button" aria-describedby={id} onClick={() => setOpen(true)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>{children}</button>
      <span className="termtip" id={id} role="tooltip" ref={tip} hidden={!open} style={{ transform: `translateX(calc(-50% + ${shift}px))` }}><span>{meaning[of]}</span></span>
    </span>
  );
}
