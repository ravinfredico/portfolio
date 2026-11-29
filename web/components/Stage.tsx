'use client';
// Canvas layer behind the hero and About: the particle scene (loaded after first paint) or the still face.
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import StaticFace from './StaticFace';
import { LOW_POWER_QUERY } from '@/lib/particles';
import { motionAllowed } from '@/lib/env';

const ParticleScene = dynamic(() => import('./ParticleScene'), { ssr: false });

export default function Stage() {
  const [mode, setMode] = useState<'wait' | 'motion' | 'static'>('wait');
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    setMobile(matchMedia(LOW_POWER_QUERY).matches);
    if (!motionAllowed()) { setMode('static'); return; }
    // three.js is ~600 KB: start loading it only once the page is up and the browser is idle
    const go = () => setMode((m) => (m === 'wait' ? 'motion' : m));
    if ('requestIdleCallback' in window) { const id = requestIdleCallback(go, { timeout: 1200 }); return () => cancelIdleCallback(id); }
    const t = setTimeout(go, 300); return () => clearTimeout(t);
  }, []);
  const fail = useCallback(() => setMode('static'), []);
  const ready = useCallback(() => document.documentElement.classList.add('has-particles'), []);
  return (
    <div className="stage-bg" aria-hidden="true">
      <div className="stage-canvas">
        <div className="spot" id="spot" />
        {mode === 'motion' && <ParticleScene mobile={mobile} onFail={fail} onReady={ready} />}
        {mode === 'static' && <StaticFace mobile={mobile} />}
      </div>
    </div>
  );
}
