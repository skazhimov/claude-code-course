import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  GitCompare,
  Lock,
  MessageSquareText,
  Terminal,
} from 'lucide-react';
import type { LevelData, Task } from '../types/course.ts';
import { useCourse } from '../state/CourseContext.tsx';
import {
  getLevelCompletionStats,
  getLevelTasksForLecture,
  isLectureComplete,
  isLectureUnlocked,
  isLevelTestUnlocked,
} from '../state/questLogic.ts';

function taskKindLabel(kind: Task['kind']) {
  switch (kind) {
    case 'terminal':
      return { label: 'Терминал', icon: Terminal };
    case 'builder':
      return { label: 'Конструктор', icon: Code2 };
    case 'diff-review':
      return { label: 'Ревью /diff', icon: GitCompare };
    case 'scenario':
      return { label: 'Кейс', icon: MessageSquareText };
  }
}

function difficultyBadge(diff: Task['difficulty']) {
  if (diff === 'EASY') {
    return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (diff === 'MEDIUM') {
    return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
  }
  return 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300';
}

interface LevelOverviewProps {
  level: LevelData;
  onNavigate: (hash: string) => void;
}

export function LevelOverview({ level, onNavigate }: LevelOverviewProps) {
  const { progress } = useCourse();
  const stats = getLevelCompletionStats(level, progress);
  const testUnlocked = isLevelTestUnlocked(level, progress);
  const lectures = level.lectures ?? [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate('#/')}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" /> К карте курса
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          Уровень {level.number}
          {level.projectName && ` · Проект: ${level.projectName}`}
        </div>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          {level.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {level.summary}
        </p>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>
              Лекций: {stats.readCount}/{stats.totalLectures} · Задач: {stats.solvedCount}/{stats.totalTasks} · Тест:{' '}
              {stats.testPassed ? `сдан (${stats.testScore}%)` : 'ожидает'}
            </span>
            <span>{stats.percent}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                stats.isFullyCompleted ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500'
              }`}
              style={{ width: `${stats.percent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        {lectures.map((lecture, idx) => {
          const unlocked = isLectureUnlocked(level.id, idx, progress, level);
          const read = progress.readLectures.includes(lecture.id);
          const complete = isLectureComplete(lecture.id, progress, level);
          const lectureTasks = getLevelTasksForLecture(level, lecture.id);

          return (
            <div
              key={lecture.id}
              className={`rounded-2xl border p-5 transition ${
                unlocked
                  ? 'border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900'
                  : 'border-slate-200/70 bg-slate-100/70 opacity-75 dark:border-slate-800 dark:bg-slate-900/40'
              }`}
            >
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onNavigate(`#/level/${level.number}/lecture/${lecture.id}`)}
                className="flex w-full items-start justify-between gap-4 text-left disabled:cursor-not-allowed"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      complete
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : unlocked
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                    }`}
                  >
                    {complete ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : unlocked ? (
                      <BookOpen className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Лекция {lecture.order} · ~{lecture.durationMin} мин
                    </div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {lecture.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {lecture.subtitle}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    complete
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : read
                        ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300'
                        : unlocked
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {complete ? 'Готово' : read ? 'Ждут задачи' : unlocked ? 'Открыта' : 'Закрыта'}
                </span>
              </button>

              {lectureTasks.length > 0 && (
                <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
                  {lectureTasks.map((task) => {
                    const solved = progress.solvedTasks.includes(task.id);
                    const meta = taskKindLabel(task.kind);
                    const KindIcon = meta.icon;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => unlocked && onNavigate(`#/level/${level.number}/task/${task.id}`)}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                          solved
                            ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/25'
                            : unlocked
                              ? 'border-slate-200 bg-slate-50 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-indigo-500 dark:hover:bg-slate-800'
                              : 'cursor-not-allowed border-slate-200/70 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/30'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                            {solved ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            ) : (
                              <KindIcon className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                            )}
                            <span className="truncate">{task.title}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold">
                            <span className={`rounded px-1.5 py-0.5 ${difficultyBadge(task.difficulty)}`}>
                              {task.difficulty}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">{meta.label}</span>
                            <span className="text-amber-600 dark:text-amber-400">+{task.xp} XP</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Final test card */}
        {level.test && (
          <button
            type="button"
            disabled={!testUnlocked}
            onClick={() => testUnlocked && onNavigate(`#/level/${level.number}/test`)}
            className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-6 text-left transition ${
              stats.testPassed
                ? 'border-emerald-300 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/30'
                : testUnlocked
                  ? 'border-indigo-400 bg-gradient-to-r from-indigo-50 to-violet-50 shadow-sm hover:shadow-md dark:border-indigo-600 dark:from-indigo-950/50 dark:to-violet-950/50'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100/80 opacity-75 dark:border-slate-800 dark:bg-slate-900/50'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  stats.testPassed
                    ? 'bg-emerald-200 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'
                    : testUnlocked
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-500 dark:bg-slate-800'
                }`}
              >
                {testUnlocked ? <ClipboardCheck className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  Итоговый тест · Порог {level.test.passThreshold}% · +{level.test.xp} XP
                </div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {level.test.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {testUnlocked
                    ? level.test.description
                    : 'Откроется, когда прочитаешь все 6 лекций и решишь все задачи уровня.'}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800 shadow-xs dark:bg-slate-900 dark:text-slate-200">
              {stats.testPassed ? `Сдан: ${stats.testScore}%` : testUnlocked ? 'Начать →' : 'Закрыт'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
