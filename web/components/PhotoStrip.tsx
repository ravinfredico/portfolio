// Leadership photo strip (M10). Frames stay blank until Ravin's photos arrive: put files in public/leadership/
// and list them in PHOTOS (src + alt); empty slots keep the placeholder.
const PHOTOS: { src: string; alt: string }[] = [];

function Frame({ k, hide }: { k: number; hide?: boolean }) {
  const p = PHOTOS[k];
  return (
    <div className="pframe" aria-hidden={hide || undefined}>
      {p ? <img src={p.src} alt={hide ? '' : p.alt} loading="lazy" decoding="async" /> : (
        <div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2" /><circle cx="12" cy="13" r="3.5" /><path d="M8 6l1.5-2h5L16 6" /></svg>Photo {k + 1}</div>
      )}
    </div>
  );
}

export default function PhotoStrip() {
  const six = (hide?: boolean) => Array.from({ length: 6 }, (_, k) => <Frame k={k} hide={hide} key={`${hide ? 'b' : 'a'}${k}`} />);
  return (
    <div className="mq photo-strip" style={{ '--dur': '70s' } as React.CSSProperties} aria-label="Photos from Komando'45 and Komando Cup 2025">
      <div className="mq-track">{six()}{six(true)}</div>
    </div>
  );
}
