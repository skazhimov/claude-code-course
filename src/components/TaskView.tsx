import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type { LevelData, Task } from '../types/course.ts';
import { useCourse } from '../state/CourseContext.tsx';
import {
  getLevelTasksForLecture,
  isLectureComplete,
  isLevelTestUnlocked,
} from '../state/questLogic.ts';
import { renderRichText } from '../utils/richText.tsx';
import { TerminalSimulator } from './tasks/TerminalSimulator.tsx';
import { BuilderExercise } from './tasks/BuilderExercise.tsx';
import { DiffReviewExercise } from './tasks/DiffReviewExercise.tsx';
import { ScenarioExercise } from './tasks/ScenarioExercise.tsx';

interface TaskViewProps {
  level: LevelData;
  task: Task;
  onNavigate: (hash: string) => void;
}

export function TaskView({ level, task, onNavigate }: TaskViewProps) {
  const { progress, markTaskSolved } = useCourse();
  const [hintsShown, setHintsShown] = useState(0);

  const solved = progress.solvedTasks.includes(task.id);
  const lecture = (level.lectures ?? []).find((l) => l.id === task.lectureId);
  const lectureTasks = lecture ? getLevelTasksForLecture(level, lecture.id) : [];
  const nextUnsolvedInLecture = lectureTasks.find(
    (t) => t.id !== task.id && !progress.solvedTasks.includes(t.id),
  );
  const lectures = level.lectures ?? [];
  const lectureIdx = lecture ? lectures.findIndex((l) => l.id === lecture.id) : -1;
  const nextLecture = lectureIdx >= 0 && lectureIdx < lectures.length - 1 ? lectures[lectureIdx + 1] : null;
  const lectureDone = lecture ? isLectureComplete(lecture.id, progress, level) : false;
  const testUnlocked = isLevelTestUnlocked(level, progress);

  const handleSolved = () => {
    markTaskSolved(task.id);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <button type="button" onClick={() => onNavigate('#/')} className="hover:text-indigo-600 dark:hover:text-indigo-400">
          Курс
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => onNavigate(`#/level/${level.number}`)}
          className="hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          Уровень {level.number}
        </button>
        {lecture && (
          <>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate(`#/level/${level.number}/lecture/${lecture.id}`)}
              className="hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              Лекция {lecture.order}
            </button>
          </>
        )}
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200">Задача</span>
      </div>

      <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
              task.difficulty === 'EASY'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : task.difficulty === 'MEDIUM'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
            }`}
          >
            {task.difficulty}
          </span>
          <span className="rounded-md bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            +{task.xp} XP
          </span>
          {solved && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> Решено
            </span>
          )}
        </div>
        <h1 className="mt-2.5 text-2xl font-extrabold text-slate-900 dark:text-white">
          {task.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {renderRichText(task.brief)}
        </p>

        {/* Progressive hints */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {hintsShown < 1 && (
            <button
              type="button"
              onClick={() => setHintsShown(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-300 dark:hover:bg-amber-950/70"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Подсказка 1 (намёк)
            </button>
          )}
          {hintsShown === 1 && (
            <button
              type="button"
              onClick={() => setHintsShown(2)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-200 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-200 dark:hover:bg-amber-900/80"
            >
              <Lightbulb className="h-3.5 w-3.5" /> Подсказка 2 (подробнее)
            </button>
          )}
        </div>

        {hintsShown > 0 && (
          <div className="mt-3 space-y-2">
            {task.hints.slice(0, hintsShown).map((hint, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/25 dark:text-amber-200"
              >
                <span className="font-bold">Подсказка {idx + 1}: </span>
                {renderRichText(hint)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Simulator Engine */}
      <div>
        {task.kind === 'terminal' && (
          <TerminalSimulator
            key={task.id}
            task={task}
            alreadySolved={solved}
            onSolved={handleSolved}
          />
        )}
        {task.kind === 'builder' && (
          <BuilderExercise
            key={task.id}
            task={task}
            alreadySolved={solved}
            onSolved={handleSolved}
          />
        )}
        {task.kind === 'diff-review' && (
          <DiffReviewExercise
            key={task.id}
            task={task}
            alreadySolved={solved}
            onSolved={handleSolved}
          />
        )}
        {task.kind === 'scenario' && (
          <ScenarioExercise
            key={task.id}
            task={task}
            alreadySolved={solved}
            onSolved={handleSolved}
          />
        )}
      </div>

      {/* Post-solve next steps */}
      {solved && (
        <div className="animate-fade-in-up mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-800/70 dark:bg-emerald-950/35">
          <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200">
            <Sparkles className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="text-sm font-extrabold">Задача засчитана! (+{task.xp} XP) — можно двигаться дальше.</div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {nextUnsolvedInLecture && (
              <button
                type="button"
                onClick={() => onNavigate(`#/level/${level.number}/task/${nextUnsolvedInLecture.id}`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                Следующая задача: {nextUnsolvedInLecture.title} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {!nextUnsolvedInLecture && lectureDone && nextLecture && (
              <button
                type="button"
                onClick={() => onNavigate(`#/level/${level.number}/lecture/${nextLecture.id}`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500"
              >
                Открыть лекцию {nextLecture.order}: {nextLecture.title}{' '}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {!nextUnsolvedInLecture && !nextLecture && testUnlocked && (
              <button
                type="button"
                onClick={() => onNavigate(`#/level/${level.number}/test`)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <ClipboardCheck className="h-4 w-4" /> Перейти к итоговому тесту уровня
              </button>
            )}
            {lecture && (
              <button
                type="button"
                onClick={() => onNavigate(`#/level/${level.number}/lecture/${lecture.id}`)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-emerald-950/60"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Вернуться к лекции {lecture.order}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
