'use client';
// Phones: the calendar scrolls sideways; start at the recent end.
import { useEffect, useRef } from 'react';
export default function ScrollToEnd({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current!; el.scrollLeft = el.scrollWidth; }, []);
  return <div className={className} ref={ref}>{children}</div>;
}
