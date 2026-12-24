import { StrictMode, Suspense, lazy, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans';
import './style.css';
import { Shell } from './shell';

const pages: Record<string, () => Promise<{ default: ComponentType }>> = {
  home: () => import('./pages/Home'),
  how: () => import('./pages/How'),
  arch: () => import('./pages/Architecture'),
  watch: () => import('./pages/Watch'),
  start: () => import('./pages/Start')
};
const id = document.body.dataset.page ?? 'home';
const Page = lazy(pages[id]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Shell page={id}>
      <Suspense fallback={<div className="loading" />}><Page /></Suspense>
    </Shell>
  </StrictMode>
);
