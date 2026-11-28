import React from 'react';

/**
 * Custom 2D Japanese vector illustrations for backgrounds, characters, and Gatekeepers.
 * Pure SVG -> Zero network latency, ultra crisp at any resolution.
 */

export const ToriiGateSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Sun behind Torii */}
    <circle cx="60" cy="62" r="38" fill="#F97316" fillOpacity="0.18" />
    <circle cx="60" cy="62" r="28" fill="#DC2626" fillOpacity="0.85" />
    {/* Top curved lintel (Kasagi) */}
    <path d="M10 26C32 33 88 33 110 26L114 34C90 40 30 40 6 34L10 26Z" fill="#B91C1C" />
    <rect x="16" y="34" width="88" height="6" rx="2" fill="#DC2626" />
    {/* Tie beam (Nuki) */}
    <rect x="20" y="52" width="80" height="7" rx="2" fill="#DC2626" />
    {/* Center plaque (Gakuzuka) */}
    <rect x="55" y="39" width="10" height="14" rx="1" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="1.5" />
    {/* Left & Right Pillars */}
    <path d="M29 38H38L36 108H27L29 38Z" fill="#DC2626" />
    <path d="M82 38H91L93 108H84L82 38Z" fill="#DC2626" />
    {/* Pillar bases (Kamebara) */}
    <rect x="24" y="102" width="15" height="8" rx="2" fill="#292524" />
    <rect x="81" y="102" width="15" height="8" rx="2" fill="#292524" />
  </svg>
);

export const TravelerSpriteSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 100 100" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    {/* Glowing aura */}
    <circle cx="50" cy="54" r="36" fill="#F97316" fillOpacity="0.22" />
    {/* Japanese straw hat (Kasa) with FPT orange band */}
    <path d="M16 40L50 18L84 40H16Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M32 30H68" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
    {/* Head */}
    <circle cx="50" cy="48" r="13" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />
    {/* Eyes */}
    <circle cx="45" cy="48" r="2" fill="#1C1917" />
    <circle cx="55" cy="48" r="2" fill="#1C1917" />
    {/* Smile */}
    <path d="M47 53Q50 56 53 53" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
    {/* Haori / Kimono cloak */}
    <path d="M32 86L37 61H63L68 86H32Z" fill="#D9381E" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
    <path d="M45 61L50 74L55 61" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
    {/* Knowledge Scroll on back */}
    <rect x="64" y="54" width="10" height="26" rx="4" transform="rotate(15 64 54)" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
  </svg>
);

export const GatekeeperAvatarSvg: React.FC<{ avatar: string; className?: string }> = ({
  avatar,
  className = 'w-20 h-20',
}) => {
  // Determine palette & headgear based on gatekeeper archetype
  const isWarrior = ['samurai', 'shogun', 'captain', 'athlete'].includes(avatar);
  const isMystic = ['shaman', 'noh', 'priest', 'mountain', 'teamaster', 'monk'].includes(avatar);
  const isModern = ['otaku', 'dj', 'gamer', 'ceo', 'politician', 'diplomat', 'manager', 'advisor', 'official', 'conductor'].includes(avatar);

  const primaryColor = isWarrior ? '#DC2626' : isMystic ? '#D97706' : isModern ? '#2563EB' : '#7C3AED';
  const accentColor = isWarrior ? '#FBBF24' : isMystic ? '#FEF08A' : isModern ? '#38BDF8' : '#F472B6';

  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      {/* Decorative Japanese Seal Frame */}
      <circle cx="60" cy="60" r="54" fill={primaryColor} fillOpacity="0.14" stroke={primaryColor} strokeWidth="2.5" strokeDasharray="6 4" />
      <circle cx="60" cy="60" r="46" fill="#1C1917" />

      {/* Sunburst behind character */}
      <circle cx="60" cy="58" r="32" fill={primaryColor} fillOpacity="0.28" />

      {/* Shoulders / Robe / Armor */}
      <path d="M26 102C28 80 42 74 60 74C78 74 92 80 94 102H26Z" fill={primaryColor} stroke={accentColor} strokeWidth="2" />
      <path d="M48 74L60 92L72 74" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />

      {/* Head / Face */}
      <circle cx="60" cy="54" r="18" fill="#FDE68A" stroke="#78350F" strokeWidth="2" />

      {/* Archetype Headgear */}
      {isWarrior && (
        <>
          {/* Samurai Kabuto Helmet with Crescent Crest */}
          <path d="M35 50C35 34 46 26 60 26C74 26 85 34 85 50H35Z" fill="#292524" stroke={accentColor} strokeWidth="2" />
          <path d="M28 56L36 44V58L28 56Z" fill="#DC2626" />
          <path d="M92 56L84 44V58L92 56Z" fill="#DC2626" />
          <path d="M46 22C52 30 68 30 74 22C66 34 54 34 46 22Z" fill="#FBBF24" />
        </>
      )}

      {isMystic && (
        <>
          {/* Shinto / Court Eboshi or Mystic Crown */}
          <path d="M44 38L52 18H68L76 38H44Z" fill="#1E293B" stroke={accentColor} strokeWidth="2" />
          <circle cx="60" cy="28" r="4" fill={accentColor} />
        </>
      )}

      {!isWarrior && !isMystic && (
        <>
          {/* Scholar / Modern Hair & Headband */}
          <path d="M40 48C40 34 48 28 60 28C72 28 80 34 80 48C74 42 46 42 40 48Z" fill="#1E293B" />
          <rect x="42" y="39" width="36" height="5" rx="2" fill={accentColor} />
        </>
      )}

      {/* Expressive Eyes & Brows */}
      <path d="M49 49L55 51" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M71 49L65 51" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="52" cy="54" r="2.2" fill="#1C1917" />
      <circle cx="68" cy="54" r="2.2" fill="#1C1917" />

      {/* Mustache or Confident Expression */}
      {isWarrior || isMystic ? (
        <path d="M52 63Q60 60 68 63" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d="M54 62Q60 66 66 62" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
};

export const StageBackdropSvg: React.FC<{ atmosphere: string; className?: string }> = ({
  atmosphere,
  className = 'w-full h-44',
}) => {
  return (
    <svg viewBox="0 0 800 220" fill="none" preserveAspectRatio="xMidYMid slice" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`sky-${atmosphere}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="60%" stopColor="#7C2D12" />
          <stop offset="100%" stopColor="#431407" />
        </linearGradient>
      </defs>
      <rect width="800" height="220" fill={`url(#sky-${atmosphere})`} />

      {/* Crimson Japanese Sun / Moon */}
      <circle cx="650" cy="85" r="56" fill="#EF4444" fillOpacity="0.75" />
      <circle cx="650" cy="85" r="72" fill="#F97316" fillOpacity="0.2" />

      {/* Distant Mount Fuji Silhouette */}
      <path d="M220 220L355 82H415L550 220H220Z" fill="#312E81" fillOpacity="0.7" />
      {/* Snow cap on Fuji */}
      <path d="M355 82H415L438 118L410 110L395 124L380 108L364 122L332 118L355 82Z" fill="#F8FAFC" fillOpacity="0.85" />

      {/* Layered Japanese Hills */}
      <path d="M0 220L120 135L270 190L420 145L590 200L740 130L800 165V220H0Z" fill="#1C1917" fillOpacity="0.65" />

      {/* Traditional Pagoda Silhouette on Left */}
      <g transform="translate(85, 88)" fill="#0C0A09">
        <rect x="28" y="0" width="4" height="20" />
        <path d="M12 20L30 10L48 20H12Z" />
        <rect x="20" y="20" width="20" height="12" />
        <path d="M8 34L30 23L52 34H8Z" />
        <rect x="18" y="34" width="24" height="14" />
        <path d="M4 50L30 38L56 50H4Z" />
        <rect x="16" y="50" width="28" height="45" />
      </g>

      {/* Torii Silhouette on Right */}
      <g transform="translate(615, 120)" fill="#0C0A09">
        <path d="M0 8C15 12 45 12 60 8L62 14C46 18 14 18 -2 14L0 8Z" />
        <rect x="8" y="22" width="44" height="5" />
        <rect x="13" y="12" width="5" height="65" />
        <rect x="42" y="12" width="5" height="65" />
      </g>

      {/* Ground path */}
      <rect y="196" width="800" height="24" fill="#0C0A09" />
    </svg>
  );
};
