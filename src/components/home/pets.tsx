/**
 * Flat illustrations of the kinds of pets the platform holds records for.
 * Each one sits on the same baseline (y = 150) in a 160 x 160 box, so they
 * line up when placed side by side. Parts with a class name (tail, eyes, ear,
 * head) have small idle animations defined in globals.css.
 */

const INK = "#253238";

/** Max: a yellow Labrador, sitting. */
export function DogIllustration({ className }: { className?: string }) {
  const fur = "#e3c08a";
  const furDark = "#c99f63";
  const cream = "#f6e7cc";
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <ellipse cx="80" cy="151" rx="38" ry="4" fill="#0e4340" opacity="0.1" />
      <path className="pet-tail pet-tail-dog" d="M104 140c14-1 24-10 24-26" fill="none" stroke={furDark} strokeWidth="9" strokeLinecap="round" />
      <path d="M50 150c-4-36 8-60 30-60s34 24 30 60Z" fill={fur} />
      <ellipse cx="80" cy="124" rx="14" ry="20" fill={cream} />
      <rect x="63" y="122" width="11" height="28" rx="5.5" fill={furDark} />
      <rect x="86" y="122" width="11" height="28" rx="5.5" fill={furDark} />
      <ellipse cx="68.5" cy="149" rx="8" ry="4.5" fill={cream} />
      <ellipse cx="91.5" cy="149" rx="8" ry="4.5" fill={cream} />
      <g className="pet-head pet-head-dog">
        <circle cx="80" cy="64" r="28" fill={fur} />
        <path d="M57 48c-13 2-15 24-9 36 7-1 13-13 13-26Z" fill={furDark} />
        <path d="M103 48c13 2 15 24 9 36-7-1-13-13-13-26Z" fill={furDark} />
        <ellipse cx="80" cy="77" rx="15" ry="11" fill={cream} />
        <ellipse cx="80" cy="71" rx="5.5" ry="3.8" fill={INK} />
        <path d="M80 75v4m0 0c-3 4-7 4-9 1m9-1c3 4 7 4 9 1" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <g className="pet-eyes">
          <circle cx="70" cy="60" r="3.2" fill={INK} />
          <circle cx="90" cy="60" r="3.2" fill={INK} />
        </g>
        <path d="M76.5 80.5c0 7 7 7 7 0Z" fill="#e58f8f" />
      </g>
      <rect x="64" y="89" width="32" height="6" rx="3" fill="#176b65" />
      <circle cx="80" cy="99" r="4" fill="#d99a27" />
    </svg>
  );
}

/** Milo: a grey tabby, sitting. */
export function CatIllustration({ className }: { className?: string }) {
  const fur = "#8f9ea4";
  const furDark = "#6d7d84";
  const light = "#d9e0e2";
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <ellipse cx="80" cy="151" rx="38" ry="4" fill="#0e4340" opacity="0.1" />
      <path className="pet-tail pet-tail-cat" d="M104 146c22 2 28-22 16-36" fill="none" stroke={furDark} strokeWidth="8" strokeLinecap="round" />
      <path d="M54 150c-2-32 10-54 26-54s28 22 26 54Z" fill={fur} />
      <ellipse cx="80" cy="128" rx="11" ry="18" fill={light} />
      <path d="M58 112c6 2 9 6 9 10M102 112c-6 2-9 6-9 10" fill="none" stroke={furDark} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="71" cy="148" rx="8" ry="4.5" fill={light} />
      <ellipse cx="89" cy="148" rx="8" ry="4.5" fill={light} />
      <g className="pet-head pet-head-cat">
        <path d="M57 68l3-27 17 15Z" fill={fur} />
        <path d="M103 68l-3-27-17 15Z" fill={fur} />
        <path d="M61 61l1.5-13 8 7Z" fill="#e9a8a8" />
        <path d="M99 61l-1.5-13-8 7Z" fill="#e9a8a8" />
        <ellipse cx="80" cy="76" rx="27" ry="23" fill={fur} />
        <path d="M74 56v8M80 54v9M86 56v8" stroke={furDark} strokeWidth="2.6" strokeLinecap="round" />
        <g className="pet-eyes">
          <ellipse cx="70" cy="75" rx="4.5" ry="5" fill="#e3b341" />
          <ellipse cx="90" cy="75" rx="4.5" ry="5" fill="#e3b341" />
          <ellipse cx="70" cy="75" rx="1.6" ry="4" fill={INK} />
          <ellipse cx="90" cy="75" rx="1.6" ry="4" fill={INK} />
        </g>
        <path d="M76.5 84h7l-3.5 3.5Z" fill="#d98585" />
        <path d="M80 87.5c-2 3-5 3-6 1m6-1c2 3 5 3 6 1" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M64 85l-12-2m12 5l-11 3m43-6l12-2m-12 5l11 3" stroke={light} strokeWidth="1.3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Pixie: a rabbit. */
export function RabbitIllustration({ className }: { className?: string }) {
  const fur = "#c8b29a";
  const light = "#efe4d6";
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <ellipse cx="80" cy="151" rx="38" ry="4" fill="#0e4340" opacity="0.1" />
      <circle cx="108" cy="136" r="8" fill={light} />
      <ellipse cx="80" cy="128" rx="29" ry="24" fill={fur} />
      <ellipse cx="80" cy="132" rx="14" ry="16" fill={light} />
      <ellipse cx="65" cy="149" rx="11" ry="5" fill={light} />
      <ellipse cx="95" cy="149" rx="11" ry="5" fill={light} />
      <g className="pet-head pet-head-rabbit">
        <g transform="rotate(-8 70 70)">
          <ellipse cx="70" cy="44" rx="8" ry="26" fill={fur} />
          <ellipse cx="70" cy="46" rx="4" ry="19" fill="#e9b4ae" />
        </g>
        <g className="pet-ear">
          <g transform="rotate(10 90 70)">
            <ellipse cx="90" cy="44" rx="8" ry="26" fill={fur} />
            <ellipse cx="90" cy="46" rx="4" ry="19" fill="#e9b4ae" />
          </g>
        </g>
        <circle cx="80" cy="84" r="22" fill={fur} />
        <g className="pet-eyes">
          <circle cx="71" cy="81" r="3" fill={INK} />
          <circle cx="89" cy="81" r="3" fill={INK} />
        </g>
        <ellipse cx="80" cy="91" rx="3.2" ry="2.4" fill="#d98585" />
        <path d="M80 93.5v3m0 0c-2 2-4 2-5 0m5 0c2 2 4 2 5 0" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="66" cy="91" r="4" fill="#e9b4ae" opacity="0.6" />
        <circle cx="94" cy="91" r="4" fill="#e9b4ae" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Kiki: a rose-ringed parakeet, common in Sri Lanka, on a perch. */
export function ParakeetIllustration({ className }: { className?: string }) {
  const green = "#5fae7c";
  const greenDark = "#3f8a5e";
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <ellipse cx="80" cy="151" rx="38" ry="4" fill="#0e4340" opacity="0.1" />
      <path d="M80 136v12M62 150h36" stroke="#8a6a4a" strokeWidth="5" strokeLinecap="round" />
      <path className="pet-tail pet-tail-bird" d="M74 124l-10 30 12-20 2 22 6-30Z" fill={greenDark} />
      <ellipse cx="80" cy="104" rx="20" ry="27" fill={green} />
      <path d="M66 96c4 16 12 26 22 30-14 2-24-10-22-30Z" fill={greenDark} />
      <path d="M48 134h64" stroke="#8a6a4a" strokeWidth="6" strokeLinecap="round" />
      <path d="M74 128v7m4-7v7m8-7v7" stroke="#d98585" strokeWidth="3" strokeLinecap="round" />
      <g className="pet-head pet-head-bird">
        <circle cx="80" cy="72" r="17" fill={green} />
        <path d="M65 80c6 9 20 10 30 2" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M66 83c7 7 19 8 28 2" fill="none" stroke="#e58f8f" strokeWidth="2" strokeLinecap="round" />
        <path d="M89 70c11 0 13 11 5 15 0-6-2-9-5-9Z" fill="#d9534f" />
        <g className="pet-eyes">
          <circle cx="84" cy="67" r="4" fill="#fff" />
          <circle cx="85" cy="67" r="2.2" fill={INK} />
        </g>
      </g>
    </svg>
  );
}
