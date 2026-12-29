import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { LevelData } from '../types/course.ts';
import { ALL_LEVELS } from '../content/levels/index.ts';
import { useCourse } from '../state/CourseContext.tsx';

interface LevelTestViewProps {
  level: LevelData;
  onNavigate: (hash: string) => void;
}

export function LevelTestView({ level, onNavigate }: LevelTestViewProps) {
  const { progress, recordTestResult } = useCourse();
  const test = level.test;
  const existing = progress.testResults[level.id];

  const [answers, setAnswers] = useState<Record<string, string>>(existing?.lastAnswers ?? {});
  const [submitted, setSubmitted] = useState(Boolean(existing?.passed));

  if (!test) return null;

  const answeredCount = test.questions.filter((q) => answers[q.id]).length;
  const correctCount = test.questions.filter(
    (q) => answers[q.id] === q.correctOptionId,
  ).length;
  const score = Math.round((correctCount / test.questions.length) * 100);
  const passed = score >= test.passThreshold;

  const nextLevel = ALL_LEVELS.find(
    (l) => l.number === level.number + 1 && l.status === 'available',
  );

  const handleSubmit = () => {
    setSubmitted(true);
    recordTestResult(level.id, score, passed, answers);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <button
        type="button"
        onClick={() => onNavigate(`#/level/${level.number}`)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" /> К уровню {level.number}
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
          <ClipboardCheck className="h-4 w-4" />
          <span>
            Итоговый тест · Уровень {level.number} · Нужно ≥ {test.passThreshold}% · +{test.xp} XP
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{test.title}</h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{test.description}</p>
        <div className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          Отвечено: {answeredCount} из {test.questions.length}
        </div>
      </div>

      {submitted && (
        <div
          className={`mt-6 rounded-3xl border p-6 ${
            passed
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/35 dark:text-emerald-100'
              : 'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-100'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {passed ? (
                <Trophy className="h-8 w-8 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <XCircle className="h-8 w-8 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
              <div>
                <h2 className="text-xl font-extrabold">
                  {passed ? `Тест сдан! ${score}%` : `Пока ${score}% — нужно минимум ${test.passThreshold}%`}
                </h2>
                <p className="mt-1 text-sm opacity-90">
                  Правильных ответов: {correctCount} из {test.questions.length}.{' '}
                  {passed
                    ? nextLevel
                      ? `Уровень ${nextLevel.number} разблокирован!`
                      : 'Поздравляем — ты полностью прошёл(а) Этап 1 курса!'
                    : 'Ниже показан разбор каждого вопроса. Посмотри объяснения и попробуй пересдать.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!passed && (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-500"
                >
                  <RotateCcw className="h-4 w-4" /> Пересдать тест
                </button>
              )}
              {passed && nextLevel && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/level/${nextLevel.number}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  Открыть уровень {nextLevel.number} <ArrowRight className="h-4 w-4" />
                </button>
              )}
              {passed && !nextLevel && (
                <button
                  type="button"
                  onClick={() => onNavigate('#/')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  К карте курса <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-5">
        {test.questions.map((q, qIdx) => {
          const picked = answers[q.id];
          const isCorrect = picked === q.correctOptionId;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="text-xs font-bold text-slate-400">Вопрос {qIdx + 1}</div>
              <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                {q.prompt}
              </h3>

              {q.codeSnippet && (
                <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-emerald-200">
                  {q.codeSnippet}
                </pre>
              )}

              <div className="mt-3.5 space-y-2">
                {q.options.map((opt) => {
                  const active = picked === opt.id;
                  const isRightOpt = opt.id === q.correctOptionId;

                  let cls =
                    'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800';
                  if (submitted) {
                    if (isRightOpt) {
                      cls =
                        'border-emerald-400 bg-emerald-50 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100';
                    } else if (active && !isRightOpt) {
                      cls =
                        'border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-100';
                    }
                  } else if (active) {
                    cls =
                      'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-100';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition disabled:cursor-default ${cls}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold">
                        {submitted && isRightOpt
                          ? '✓'
                          : submitted && active && !isRightOpt
                            ? '✕'
                            : active
                              ? '●'
                              : ''}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  )}
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            {answeredCount === test.questions.length
              ? 'Все вопросы заполнены — можно проверять!'
              : `Ответь ещё на ${test.questions.length - answeredCount} вопрос(а/ов).`}
          </div>
          <button
            type="button"
            disabled={answeredCount < test.questions.length}
            onClick={handleSubmit}
            className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Сдать тест
          </button>
        </div>
      )}
    </div>
  );
}
