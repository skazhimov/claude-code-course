import type { CharacterId } from '../types/course.ts';
import { CHARACTERS } from '../content/characters.ts';
import sashaImg from '../assets/avatars/sasha.jpg';
import igorImg from '../assets/avatars/igor.jpg';
import kiraImg from '../assets/avatars/kira.jpg';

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
  sasha: 'ring-sky-300/90 dark:ring-sky-600/75',
  igor: 'ring-amber-300/90 dark:ring-amber-600/75',
  kira: 'ring-violet-300/90 dark:ring-violet-600/75',
  narrator: 'ring-slate-300 dark:ring-slate-600',
};

const AVATAR_IMAGES: Partial<Record<CharacterId, string>> = {
  sasha: sashaImg,
  igor: igorImg,
  kira: kiraImg,
};

export function CharacterAvatar({ id, size = 'md', className = '' }: CharacterAvatarProps) {
  const ch = CHARACTERS[id];
  const src = AVATAR_IMAGES[id];

  if (!src) {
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
    >
      <img
        src={src}
        alt={ch.name}
        loading="lazy"
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
