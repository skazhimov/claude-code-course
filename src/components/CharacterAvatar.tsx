import type { CharacterId } from '../types/course.ts';
import { CHARACTERS } from '../content/characters.ts';

type AvatarSize = 'sm' | 'md' | 'lg';

interface CharacterAvatarProps {
  id: CharacterId;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-14 w-14',
};

const RING_CLASSES: Record<CharacterId, string> = {
  sasha: 'ring-sky-300/80 dark:ring-sky-600/70',
  igor: 'ring-amber-300/85 dark:ring-amber-600/70',
  kira: 'ring-violet-300/85 dark:ring-violet-600/70',
  narrator: 'ring-slate-300 dark:ring-slate-600',
};

function SashaSvg() {
  return (
    <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-sasha-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id="avatar-sasha-hoodie" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="128" height="128" fill="url(#avatar-sasha-bg)" />
      <circle cx="24" cy="22" r="28" fill="#ffffff" fillOpacity="0.28" />
      <circle cx="108" cy="108" r="24" fill="#38bdf8" fillOpacity="0.25" />

      {/* Hoodie shoulders */}
      <path d="M18 128c4-22 20-34 46-34s42 12 46 34H18z" fill="url(#avatar-sasha-hoodie)" />
      {/* Hood rim */}
      <path d="M36 102c8-10 48-10 56 0-6 12-50 12-56 0z" fill="#0c4a6e" fillOpacity="0.35" />
      {/* Hoodie strings */}
      <path d="M54 106v18M74 106v18" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="54" cy="124" r="2" fill="#e0f2fe" />
      <circle cx="74" cy="124" r="2" fill="#e0f2fe" />

      {/* Neck & shadow */}
      <rect x="54" y="81" width="20" height="22" rx="8" fill="#f1c29e" />
      <path d="M54 89c4 5 16 5 20 0v-5H54v5z" fill="#d99f77" fillOpacity="0.65" />

      {/* Headphones around neck */}
      <path d="M40 96c2 14 46 14 48 0" fill="none" stroke="#f8fafc" strokeWidth="6" strokeLinecap="round" />
      <rect x="33" y="90" width="14" height="20" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="37" y="94" width="6" height="12" rx="3" fill="#0ea5e9" fillOpacity="0.35" />
      <rect x="81" y="90" width="14" height="20" rx="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="85" y="94" width="6" height="12" rx="3" fill="#0ea5e9" fillOpacity="0.35" />

      {/* Ears */}
      <circle cx="34" cy="59" r="7.5" fill="#f1c29e" />
      <circle cx="34" cy="59" r="3.5" fill="#d99f77" fillOpacity="0.55" />
      <circle cx="94" cy="59" r="7.5" fill="#f1c29e" />
      <circle cx="94" cy="59" r="3.5" fill="#d99f77" fillOpacity="0.55" />

      {/* Face */}
      <path d="M35 55c0-19 12-30 29-30s29 11 29 30v7c0 17-12 29-29 29S35 79 35 62v-7z" fill="#f8d2b4" />

      {/* Hair back/top messy dark brown */}
      <path
        d="M32 54c-1-21 12-37 32-37 14 0 25 7 30 19 3 7 3 14 1 19-3-7-6-13-11-16-8 6-20 8-30 5-7 6-13 8-18 14-2-1-4-2-4-4z"
        fill="#4a3121"
      />
      {/* Messy tuft & highlight */}
      <path d="M51 19c6-6 18-7 25-1-5 1-9 3-13 6-4-3-8-4-12-5z" fill="#4a3121" />
      <path d="M46 31c8-6 21-8 31-4" fill="none" stroke="#7c5339" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.65" />

      {/* Eyebrows */}
      <path d="M45 48c3-2.5 8-2.5 11 0" fill="none" stroke="#3e2718" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M72 48c3-2.5 8-2.5 11 0" fill="none" stroke="#3e2718" strokeWidth="2.8" strokeLinecap="round" />

      {/* Eyes */}
      <ellipse cx="50.5" cy="57" rx="4.2" ry="4.6" fill="#1e293b" />
      <circle cx="52" cy="55.2" r="1.5" fill="#ffffff" />
      <ellipse cx="77.5" cy="57" rx="4.2" ry="4.6" fill="#1e293b" />
      <circle cx="79" cy="55.2" r="1.5" fill="#ffffff" />

      {/* Cheeks */}
      <ellipse cx="44" cy="67" rx="5.5" ry="3.2" fill="#fb7185" fillOpacity="0.28" />
      <ellipse cx="84" cy="67" rx="5.5" ry="3.2" fill="#fb7185" fillOpacity="0.28" />

      {/* Nose */}
      <path d="M64 59c-1 4-2.5 6.5-1 8 1 1 2.8 1 3.8 0" fill="none" stroke="#c98e68" strokeWidth="2.2" strokeLinecap="round" />

      {/* Warm enthusiastic smile */}
      <path d="M53 74c5 6 17 6 22 0" fill="none" stroke="#9a3412" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function IgorSvg() {
  return (
    <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-igor-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fcd34d" />
        </linearGradient>
        <linearGradient id="avatar-igor-sweater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="128" height="128" fill="url(#avatar-igor-bg)" />
      <circle cx="22" cy="24" r="30" fill="#ffffff" fillOpacity="0.32" />
      <circle cx="108" cy="108" r="24" fill="#f59e0b" fillOpacity="0.22" />

      {/* Sweater shoulders */}
      <path d="M14 128c5-23 22-35 50-35s45 12 50 35H14z" fill="url(#avatar-igor-sweater)" />
      {/* Subtle amber knit accent stripe */}
      <path d="M24 119c22-5 58-5 80 0" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeOpacity="0.7" />
      {/* Shirt collar */}
      <path d="M48 94l16 14 16-14-6-6H54l-6 6z" fill="#f8fafc" />
      <path d="M51 94l13 12 13-12" fill="none" stroke="#cbd5e1" strokeWidth="1.5" />

      {/* Neck & shadow */}
      <rect x="53" y="80" width="22" height="22" rx="8" fill="#eac09e" />
      <path d="M53 89c5 5 17 5 22 0v-6H53v6z" fill="#c9956f" fillOpacity="0.6" />

      {/* Ears */}
      <circle cx="34" cy="59" r="7.5" fill="#eac09e" />
      <circle cx="34" cy="59" r="3.5" fill="#c9956f" fillOpacity="0.55" />
      <circle cx="94" cy="59" r="7.5" fill="#eac09e" />
      <circle cx="94" cy="59" r="3.5" fill="#c9956f" fillOpacity="0.55" />

      {/* Face */}
      <path d="M35 55c0-18 12-30 29-30s29 12 29 30v7c0 17-12 29-29 29S35 79 35 62v-7z" fill="#f2cbb0" />

      {/* Hair with subtle silver at temples */}
      <path
        d="M33 52c0-19 13-33 31-33s31 14 31 33c-3-6-6-11-12-13-10-3-28-3-38 0-6 2-9 7-12 13z"
        fill="#3b322c"
      />
      <path d="M34 49c0-5 2-9 5-12l2 14c-3 2-5 4-7 6v-8z" fill="#94a3b8" fillOpacity="0.55" />
      <path d="M94 49c0-5-2-9-5-12l-2 14c3 2 5 4 7 6v-8z" fill="#94a3b8" fillOpacity="0.55" />
      <path d="M47 28c9-4 24-4 34 0" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.4" />

      {/* Neat short beard & mustache */}
      <path
        d="M36 62c1 16 11 30 28 30s27-14 28-30h-4c-2 8-7 13-13 15-4 1-7-2-11-2s-7 3-11 2c-6-2-11-7-13-15h-4z"
        fill="#443832"
      />
      {/* Chin beard inner face opening */}
      <path d="M51 70c4-4 22-4 26 0 0 8-6 11-13 11s-13-3-13-11z" fill="#f2cbb0" />
      {/* Mustache */}
      <path d="M51 71c4-4 9-4 13-1 4-3 9-3 13 1-4 1.5-9 1-13-0.5-4 1.5-9 2-13 0.5z" fill="#3b322c" />

      {/* Eyebrows */}
      <path d="M43 46c3.5-2 8.5-2 12 0" fill="none" stroke="#3b322c" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M73 46c3.5-2 8.5-2 12 0" fill="none" stroke="#3b322c" strokeWidth="2.8" strokeLinecap="round" />

      {/* Eyes */}
      <ellipse cx="49.5" cy="56" rx="3.8" ry="4" fill="#1e293b" />
      <circle cx="51" cy="54.5" r="1.3" fill="#ffffff" />
      <ellipse cx="78.5" cy="56" rx="3.8" ry="4" fill="#1e293b" />
      <circle cx="80" cy="54.5" r="1.3" fill="#ffffff" />

      {/* Round glasses */}
      <circle cx="49.5" cy="56" r="11" fill="#ffffff" fillOpacity="0.16" stroke="#334155" strokeWidth="2.5" />
      <circle cx="78.5" cy="56" r="11" fill="#ffffff" fillOpacity="0.16" stroke="#334155" strokeWidth="2.5" />
      <path d="M60.5 55.5c2-1.8 5-1.8 7 0" fill="none" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38.5 55l-5-1.5M89.5 55l5-1.5" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
      {/* Glass sheen */}
      <path d="M43 51l4-4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M72 51l4-4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.65" />

      {/* Nose */}
      <path d="M64 58c-.8 4-2 6-.6 7.5 1 .9 2.5.9 3.4 0" fill="none" stroke="#c38d67" strokeWidth="2" strokeLinecap="round" />

      {/* Kind reassuring smile */}
      <path d="M55 74c4.5 4.2 13.5 4.2 18 0" fill="none" stroke="#7c2d12" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function KiraSvg() {
  return (
    <svg viewBox="0 0 128 128" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="avatar-kira-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ede9fe" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
        <linearGradient id="avatar-kira-jacket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6d28d9" />
          <stop offset="100%" stopColor="#4c1d95" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="128" height="128" fill="url(#avatar-kira-bg)" />
      <circle cx="24" cy="20" r="28" fill="#ffffff" fillOpacity="0.34" />
      <circle cx="106" cy="108" r="25" fill="#8b5cf6" fillOpacity="0.24" />

      {/* Back bob hair layer */}
      <path
        d="M27 56c0-25 15-40 37-40s37 15 37 40v28c0 9-5 15-12 16H39c-7-1-12-7-12-16V56z"
        fill="#271c3a"
      />

      {/* Jacket shoulders & light tee */}
      <path d="M18 128c4-22 20-34 46-34s42 12 46 34H18z" fill="url(#avatar-kira-jacket)" />
      <path d="M48 95h32l-4 33H52l-4-33z" fill="#f8fafc" />
      {/* Jacket lapels */}
      <path d="M46 95l11 22-9 11h-6l4-33z" fill="#5b21b6" />
      <path d="M82 95l-11 22 9 11h6l-4-33z" fill="#5b21b6" />

      {/* Neck & shadow */}
      <rect x="55" y="80" width="18" height="21" rx="7" fill="#f2c9ae" />
      <path d="M55 88c4 4 14 4 18 0v-5H55v5z" fill="#d49e7c" fillOpacity="0.6" />

      {/* Ears & stud earrings */}
      <circle cx="35" cy="59" r="6.5" fill="#f2c9ae" />
      <circle cx="93" cy="59" r="6.5" fill="#f2c9ae" />
      <circle cx="35" cy="64" r="2.2" fill="#fde68a" stroke="#d97706" strokeWidth="0.7" />
      <circle cx="93" cy="64" r="2.2" fill="#fde68a" stroke="#d97706" strokeWidth="0.7" />

      {/* Face */}
      <path d="M36 55c0-18 12-29 28-29s28 11 28 29v7c0 16-12 28-28 28S36 78 36 62v-7z" fill="#f9d8c0" />

      {/* Stylish bob front bangs with violet sheen */}
      <path
        d="M32 52c1-20 14-34 32-34 19 0 31 13 32 34-4-11-11-18-23-22-11 7-26 11-41 22z"
        fill="#271c3a"
      />
      <path
        d="M36 51c0 14-1 26-4 33-3-3-5-11-5-21 0-12 4-23 9-28v16z"
        fill="#271c3a"
      />
      <path
        d="M92 51c0 14 1 26 4 33 3-3 5-11 5-21 0-12-4-23-9-28v16z"
        fill="#271c3a"
      />
      <path d="M46 28c10-6 26-7 36-1" fill="none" stroke="#8b5cf6" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.45" />

      {/* Eyebrows */}
      <path d="M45 48c3.5-2.5 8.5-2.5 11.5-.5" fill="none" stroke="#271c3a" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M71.5 47.5c3-2 8-2 11.5.5" fill="none" stroke="#271c3a" strokeWidth="2.6" strokeLinecap="round" />

      {/* Eyes with subtle lashes */}
      <path d="M46 54.5c2-2 6.5-2 9 0" fill="none" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="50.5" cy="57" rx="4.2" ry="4.5" fill="#1e1b4b" />
      <circle cx="52" cy="55.2" r="1.5" fill="#ffffff" />
      <path d="M73 54.5c2.5-2 7-2 9 0" fill="none" stroke="#1e1b4b" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="77.5" cy="57" rx="4.2" ry="4.5" fill="#1e1b4b" />
      <circle cx="79" cy="55.2" r="1.5" fill="#ffffff" />

      {/* Cheeks */}
      <ellipse cx="44" cy="67" rx="5.2" ry="3" fill="#f472b6" fillOpacity="0.28" />
      <ellipse cx="84" cy="67" rx="5.2" ry="3" fill="#f472b6" fillOpacity="0.28" />

      {/* Nose */}
      <path d="M64 59c-.8 4-2 6-.7 7.3.8.8 2.2.8 3.2 0" fill="none" stroke="#cb9370" strokeWidth="2" strokeLinecap="round" />

      {/* Confident warm smile */}
      <path d="M54 74c5 5.2 15 5.2 20 0" fill="none" stroke="#9d174d" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function CharacterAvatar({ id, size = 'md', className = '' }: CharacterAvatarProps) {
  const ch = CHARACTERS[id];

  if (id === 'narrator') {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-extrabold text-white shadow-sm ring-2 ${SIZE_CLASSES[size]} ${RING_CLASSES[id]} ${ch.avatarBg} ${className}`}
        aria-label={ch.name}
      >
        {ch.avatarInitials}
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 overflow-hidden rounded-2xl shadow-sm ring-2 ${SIZE_CLASSES[size]} ${RING_CLASSES[id]} ${className}`}
      role="img"
      aria-label={ch.name}
    >
      {id === 'sasha' && <SashaSvg />}
      {id === 'igor' && <IgorSvg />}
      {id === 'kira' && <KiraSvg />}
    </div>
  );
}
