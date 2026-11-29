'use client';
// Copy email + toast (M11). The toast uses Motion: slides up on the drawer curve and leaves the way it came.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CopyIcon, LINKS } from './icons';

export default function CopyEmail() {
  const [toast, setToast] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(LINKS.email); setToast(true); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(false), 2200); }
    catch { location.href = 'mailto:' + LINKS.email; }
  };
  const off = reduce ? { opacity: 0 } : { opacity: 0, y: 'calc(100% + 32px)' };
  return (
    <>
      <button className="email" id="copy-email" type="button" onClick={copy}>
        <span className="mono">{LINKS.email}</span>
        <span className="email-act"><CopyIcon /><span className="t">Copy</span></span>
      </button>
      {/* portal: the contact row is transformed by its reveal animation, which would trap position:fixed */}
      {mounted && createPortal(<div className="toast-wrap" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div className="toast is-on" initial={off} animate={{ opacity: 1, y: 0 }} exit={off}
              transition={{ duration: reduce ? 0.2 : 0.4, ease: [0.32, 0.72, 0, 1] }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="#4ADE80" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Email copied
            </motion.div>
          )}
        </AnimatePresence>
      </div>, document.body)}
    </>
  );
}
