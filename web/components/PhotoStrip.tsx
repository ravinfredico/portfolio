// Leadership photo strip (M10). Photos live in public/leadership/ (800x600 WebP, 4:3, metadata stripped);
// list them in PHOTOS (src + alt). Empty slots keep the placeholder.
const PHOTOS: { src: string; alt: string }[] = [
  { src: '/leadership/komando-cup.webp', alt: 'Komando Cup group photo at night on an outdoor court' },
  { src: '/leadership/angkringan.webp', alt: "Komando'45 members and guests at the Angkringan 2026 booth" },
  { src: '/leadership/awarding-night.webp', alt: "Komando'45 Awarding Night: Archery's Night, The Last Arrow of Abimanyu Sakhyabandha" },
  { src: '/leadership/night-pace.webp', alt: 'Night Pace 5.5 km run group photo in front of the event banner' },
  { src: '/leadership/batik-committee.webp', alt: "Komando'45 members in matching batik" },
  { src: '/leadership/badminton.webp', alt: 'Badminton session at PJS Sports Centre' },
];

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
