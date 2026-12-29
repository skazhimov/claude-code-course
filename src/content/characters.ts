import type { CharacterId } from '../types/course.ts';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  role: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  nameColor: string;
  avatarBg: string;
  avatarInitials: string;
}

export const CHARACTERS: Record<CharacterId, CharacterMeta> = {
  sasha: {
    id: 'sasha',
    name: 'Саша',
    role: 'Стажёр',
    accentBg: 'bg-sky-50/90 dark:bg-sky-950/35',
    accentBorder: 'border-sky-200 dark:border-sky-800/60',
    accentText: 'text-sky-950 dark:text-sky-100',
    nameColor: 'text-sky-700 dark:text-sky-300',
    avatarBg: 'from-sky-500 to-cyan-500',
    avatarInitials: 'С',
  },
  igor: {
    id: 'igor',
    name: 'Игорь',
    role: 'Наставник · база и архитектура',
    accentBg: 'bg-amber-50/80 dark:bg-amber-950/30',
    accentBorder: 'border-amber-200 dark:border-amber-800/55',
    accentText: 'text-amber-950 dark:text-amber-100',
    nameColor: 'text-amber-700 dark:text-amber-300',
    avatarBg: 'from-amber-500 to-orange-500',
    avatarInitials: 'И',
  },
  kira: {
    id: 'kira',
    name: 'Кира',
    role: 'Наставник · команды и автоматизация',
    accentBg: 'bg-violet-50/85 dark:bg-violet-950/35',
    accentBorder: 'border-violet-200 dark:border-violet-800/60',
    accentText: 'text-violet-950 dark:text-violet-100',
    nameColor: 'text-violet-700 dark:text-violet-300',
    avatarBg: 'from-violet-500 to-indigo-600',
    avatarInitials: 'К',
  },
  narrator: {
    id: 'narrator',
    name: 'За кадром',
    role: 'История студии',
    accentBg: 'bg-slate-100/80 dark:bg-slate-900/70',
    accentBorder: 'border-slate-200 dark:border-slate-700',
    accentText: 'text-slate-700 dark:text-slate-300',
    nameColor: 'text-slate-600 dark:text-slate-400',
    avatarBg: 'from-slate-500 to-slate-700',
    avatarInitials: '·',
  },
};
