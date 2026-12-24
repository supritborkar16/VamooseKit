import { useState } from 'react';
import { REPO } from '../links';

type V = { id: string; title: string; by: string; date: string; min: string; why: string; part: string; to: string };
const videos: V[] = [
  { id: 'KKNXx51BbkI', title: 'Why Every Hash Is Exactly 64 Characters (SHA-256 Explained)', by: 'calculusphile', date: 'November 2026', min: '2:38', why: 'The quickest way into fingerprints for files: why one changed letter gives a completely different result, and why the size of a file proves nothing.', part: 'How the kit compares a copy', to: './architecture.html#file' },
  { id: 'k7eRj3-afQY', title: 'How Does Hashing Work? SHA-256 & File Integrity in 4 Minutes', by: 'SysInsight', date: 'September 2026', min: '4:00', why: 'Follows one small file from its bytes to the comparison at the end. That is what the kit does with each of yours.', part: 'One file, step by step', to: './architecture.html#file' },
  { id: '4lzchY6f59M', title: 'How Does a USB Flash Drive Store Data Without Power?', by: 'Secrets Of Simple Things', date: 'August 2026', min: '13:45', why: 'What happens inside the stick when you copy a file, why flash memory wears out, and why ejecting still matters.', part: 'Pulling the stick out', to: './architecture.html#pull' },
  { id: 'cUTlXJl8wso', title: 'How to Use the 3-2-1 Backup Rule to Prevent Data Loss on Windows 11', by: 'Wondershare Recoverit', date: 'March 2026', min: '6:54', why: 'Three copies, two kinds of storage, one somewhere else. A stick made with the kit is one of the three. The channel sells recovery software and mentions it.', part: 'What the kit does not do', to: './architecture.html#limits' },
  { id: 'hy7_XC8hZ5c', title: 'How USB Flash Drive Works?', by: 'chrvoje_engineering', date: 'March 2023', min: '3:38', why: 'A short look at the parts of a stick: the connector, the controller and the memory chip.', part: 'Measuring your drive', to: './architecture.html#plan' },
  { id: 'f9EbD6iY9zI', title: 'How Does SHA-256 Work?', by: 'learnmeabitcoin', date: 'May 2020', min: '22:59', why: 'The older, long one. It animates every operation inside SHA-256, for when you want to see all of it.', part: 'Fingerprints', to: './architecture.html#file' }
];

function Player({ v, big }: { v: V; big?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <div className="player">
      {on
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        : <button onClick={() => setOn(true)} aria-label={`Play: ${v.title}`}><img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading={big ? 'eager' : 'lazy'} /><span className="playmark"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor" /></svg></span><span className="min">{v.min}</span></button>}
    </div>
  );
}

export default function Watch() {
  const [top, ...rest] = videos;
  return (
    <>
      <section className="wrap pagetop"><h1>Watch the ideas behind it</h1><p className="lead">Six videos by other people, newest first. Each one explains something the kit really does.</p></section>
      <section className="wrap feature">
        <Player v={top} big />
        <div><h2>{top.title}</h2><p className="soft">{top.by}, {top.date}</p><p>{top.why}</p><p><a className="more" href={top.to}>In the kit: {top.part}</a></p></div>
      </section>
      <section className="wrap videos">
        {rest.map(v => <article key={v.id}><Player v={v} /><h2>{v.title}</h2><p className="soft">{v.by}, {v.date}</p><p>{v.why}</p><p><a className="more" href={v.to}>In the kit: {v.part}</a></p></article>)}
      </section>
      <section className="wrap note"><p className="soft">The pictures come from YouTube, and a video only loads when you press play. The makers have no connection with VamooseKit. Know a better one? <a className="more" href={`${REPO}/issues`}>Suggest it on GitHub</a></p></section>
    </>
  );
}
