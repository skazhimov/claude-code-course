import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CourseProgress } from '../types/course.ts';
import {
  PROGRESS_STORAGE_KEY,
  THEME_STORAGE_KEY,
  calculateTotalXp,
  createInitialProgress,
  validateImportedProgress,
} from './questLogic.ts';
import { ALL_LEVELS } from '../content/levels/index.ts';

type ThemeMode = 'light' | 'dark';

interface CourseContextValue {
  progress: CourseProgress;
  theme: ThemeMode;
  totalXp: number;
  toggleTheme: () => void;
  markLectureRead: (lectureId: string) => void;
  markTaskSolved: (taskId: string) => void;
  recordTestResult: (
    levelId: string,
    score: number,
    passed: boolean,
    answers: Record<string, string>,
  ) => void;
  exportProgressJson: () => string;
  importProgressJson: (jsonText: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

function loadInitialProgress(): CourseProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw);
    return validateImportedProgress(parsed) ?? createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function CourseProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<CourseProgress>(loadInitialProgress);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);

  useEffect(() => {
    try {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const totalXp = useMemo(() => calculateTotalXp(progress, ALL_LEVELS), [progress]);

  useEffect(() => {
    try {
      const toStore: CourseProgress = {
        ...progress,
        xp: totalXp,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(toStore));
    } catch {
      // ignore storage errors
    }
  }, [progress, totalXp]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const markLectureRead = useCallback((lectureId: string) => {
    setProgress((prev) => {
      if (prev.readLectures.includes(lectureId)) return prev;
      return {
        ...prev,
        readLectures: [...prev.readLectures, lectureId],
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const markTaskSolved = useCallback((taskId: string) => {
    setProgress((prev) => {
      if (prev.solvedTasks.includes(taskId)) return prev;
      return {
        ...prev,
        solvedTasks: [...prev.solvedTasks, taskId],
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const recordTestResult = useCallback(
    (levelId: string, score: number, passed: boolean, answers: Record<string, string>) => {
      setProgress((prev) => {
        const existing = prev.testResults[levelId];
        return {
          ...prev,
          testResults: {
            ...prev.testResults,
            [levelId]: {
              score,
              passed: Boolean(existing?.passed || passed),
              attempts: (existing?.attempts ?? 0) + 1,
              bestScore: Math.max(existing?.bestScore ?? 0, score),
              lastAnswers: answers,
            },
          },
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [],
  );

  const exportProgressJson = useCallback(() => {
    return JSON.stringify({ ...progress, xp: totalXp }, null, 2);
  }, [progress, totalXp]);

  const importProgressJson = useCallback((jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText);
      const valid = validateImportedProgress(parsed);
      if (!valid) {
        return { ok: false, error: 'Неверный формат файла прогресса.' };
      }
      setProgress(valid);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Не удалось разобрать JSON. Проверь, что строка скопирована целиком.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createInitialProgress());
  }, []);

  const value = useMemo<CourseContextValue>(
    () => ({
      progress,
      theme,
      totalXp,
      toggleTheme,
      markLectureRead,
      markTaskSolved,
      recordTestResult,
      exportProgressJson,
      importProgressJson,
      resetProgress,
    }),
    [
      progress,
      theme,
      totalXp,
      toggleTheme,
      markLectureRead,
      markTaskSolved,
      recordTestResult,
      exportProgressJson,
      importProgressJson,
      resetProgress,
    ],
  );

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourse() {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error('useCourse must be used inside CourseProvider');
  return ctx;
}
