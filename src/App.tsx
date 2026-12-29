import { useEffect, useState } from 'react';
import { CourseProvider, useCourse } from './state/CourseContext.tsx';
import { ALL_LEVELS } from './content/levels/index.ts';
import type { Route } from './types/course.ts';
import {
  isLectureUnlocked,
  isLevelTestUnlocked,
  isLevelUnlocked,
  isTaskUnlocked,
} from './state/questLogic.ts';
import { Header } from './components/Header.tsx';
import { ProgressModal } from './components/ProgressModal.tsx';
import { CourseMap } from './components/CourseMap.tsx';
import { LevelOverview } from './components/LevelOverview.tsx';
import { LectureView } from './components/LectureView.tsx';
import { TaskView } from './components/TaskView.tsx';
import { LevelTestView } from './components/LevelTestView.tsx';

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { view: 'map' };
  if (parts[0] === 'level' && parts[1]) {
    const levelNumber = Number(parts[1]);
    if (!Number.isInteger(levelNumber) || levelNumber < 1) return { view: 'map' };
    if (parts.length === 2) return { view: 'level', levelNumber };
    if (parts[2] === 'lecture' && parts[3]) {
      return { view: 'lecture', levelNumber, lectureId: parts[3] };
    }
    if (parts[2] === 'task' && parts[3]) {
      return { view: 'task', levelNumber, taskId: parts[3] };
    }
    if (parts[2] === 'test') {
      return { view: 'test', levelNumber };
    }
  }
  return { view: 'map' };
}

function AppContent() {
  const { progress } = useCourse();
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (hash: string) => {
    setLockedNotice(null);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Enforce strict quest guards on direct URL access
  useEffect(() => {
    if (route.view === 'map') return;

    const level = ALL_LEVELS.find((l) => l.number === route.levelNumber);
    if (!level || level.status !== 'available') {
      setLockedNotice('Этот уровень ещё не открыт. Выбери доступный уровень на карте.');
      window.location.hash = '#/';
      return;
    }

    if (!isLevelUnlocked(level.number, progress, ALL_LEVELS)) {
      setLockedNotice(
        `Уровень ${level.number} закрыт: сначала пройди все лекции, задачи и сдай тест уровня ${level.number - 1} на ≥ 80%.`,
      );
      window.location.hash = '#/';
      return;
    }

    if (route.view === 'lecture') {
      const idx = (level.lectures ?? []).findIndex((l) => l.id === route.lectureId);
      if (idx === -1 || !isLectureUnlocked(level.id, idx, progress, level, ALL_LEVELS)) {
        setLockedNotice('Эта лекция пока закрыта: сначала прочитай предыдущую лекцию и реши её задачи.');
        window.location.hash = `#/level/${level.number}`;
      }
    } else if (route.view === 'task') {
      const task = (level.tasks ?? []).find((t) => t.id === route.taskId);
      if (!task || !isTaskUnlocked(task, progress, level, ALL_LEVELS)) {
        setLockedNotice('Эта задача пока закрыта: открой её лекцию после прохождения предыдущих.');
        window.location.hash = `#/level/${level.number}`;
      }
    } else if (route.view === 'test') {
      if (!isLevelTestUnlocked(level, progress, ALL_LEVELS)) {
        setLockedNotice('Итоговый тест закрыт: сначала прочитай все лекции и реши все задачи уровня.');
        window.location.hash = `#/level/${level.number}`;
      }
    }
  }, [route, progress]);

  const currentLevel =
    route.view !== 'map' ? ALL_LEVELS.find((l) => l.number === route.levelNumber) : undefined;

  let page = <CourseMap onNavigate={navigate} lockedNotice={lockedNotice} />;

  if (route.view === 'level' && currentLevel && isLevelUnlocked(currentLevel.number, progress, ALL_LEVELS)) {
    page = <LevelOverview level={currentLevel} onNavigate={navigate} />;
  } else if (
    route.view === 'lecture' &&
    currentLevel &&
    isLevelUnlocked(currentLevel.number, progress, ALL_LEVELS)
  ) {
    const idx = (currentLevel.lectures ?? []).findIndex((l) => l.id === route.lectureId);
    const lecture = idx >= 0 ? currentLevel.lectures?.[idx] : undefined;
    if (lecture && isLectureUnlocked(currentLevel.id, idx, progress, currentLevel, ALL_LEVELS)) {
      page = <LectureView level={currentLevel} lecture={lecture} onNavigate={navigate} />;
    }
  } else if (
    route.view === 'task' &&
    currentLevel &&
    isLevelUnlocked(currentLevel.number, progress, ALL_LEVELS)
  ) {
    const task = (currentLevel.tasks ?? []).find((t) => t.id === route.taskId);
    if (task && isTaskUnlocked(task, progress, currentLevel, ALL_LEVELS)) {
      page = <TaskView level={currentLevel} task={task} onNavigate={navigate} />;
    }
  } else if (
    route.view === 'test' &&
    currentLevel &&
    isLevelTestUnlocked(currentLevel, progress, ALL_LEVELS)
  ) {
    page = <LevelTestView level={currentLevel} onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        onNavigateHome={() => navigate('#/')}
        onOpenProgress={() => setProgressModalOpen(true)}
      />
      <main className="pb-16">{page}</main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        «Claude Code с нуля» — учебный интерактивный курс · Весь прогресс хранится локально в браузере
      </footer>
      <ProgressModal open={progressModalOpen} onClose={() => setProgressModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <CourseProvider>
      <AppContent />
    </CourseProvider>
  );
}
