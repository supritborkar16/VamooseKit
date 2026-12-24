import { useEffect, useState } from 'react';

export function useMedia(query: string) {
  const [on, setOn] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query), f = () => setOn(m.matches);
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, [query]);
  return on;
}
export const useCalm = () => useMedia('(prefers-reduced-motion: reduce)');

export async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  const d = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
/** The SHA-256 of some text, worked out in this browser. Give flip to change one bit of one byte first. */
export function useHash(text: string, flip = -1) {
  const [hash, setHash] = useState('');
  useEffect(() => {
    let live = true;
    const b = new TextEncoder().encode(text);
    if (flip >= 0 && b.length) b[flip % b.length] ^= 1;
    sha256(b).then(h => live && setHash(h));
    return () => { live = false; };
  }, [text, flip]);
  return hash;
}

/** As Windows and the kit show it: 1 GB is 1024 MB. */
export function size(b: number) {
  if (b >= 2 ** 40) return `${+(b / 2 ** 40).toFixed(1)} TB`;
  if (b >= 2 ** 30) return `${+(b / 2 ** 30).toFixed(1)} GB`;
  if (b >= 2 ** 20) return `${Math.round(b / 2 ** 20)} MB`;
  return `${Math.ceil(b / 1024)} KB`;
}
export function time(s: number) {
  if (s < 60) return `${Math.max(1, Math.round(s))} sec`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  const h = Math.floor(s / 3600), m = Math.round((s - h * 3600) / 60);
  return h >= 10 || !m ? `${Math.round(s / 3600)} h` : m === 60 ? `${h + 1} h` : `${h} h ${m} min`;
}
/** The same sum as in the kit: Get-PcbSeconds in pcbackup.ps1. 25 MB a second and 0.03 s a file are its values for a usual stick. */
export const seconds = (bytes: number, files: number, speed = 25e6, each = 0.03) => bytes / speed + files * each;
