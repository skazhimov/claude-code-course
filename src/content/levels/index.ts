import type { LevelData } from '../../types/course.ts';
import { ROADMAP_LEVELS } from '../roadmap.ts';
import { level01 } from './level01.ts';
import { level02 } from './level02.ts';
import { level03 } from './level03.ts';
import { level04 } from './level04.ts';

const READY_MAP: Record<string, LevelData> = {
  level01,
  level02,
  level03,
  level04,
};

export const ALL_LEVELS: LevelData[] = ROADMAP_LEVELS.map(
  (item) => READY_MAP[item.id] ?? item,
);
