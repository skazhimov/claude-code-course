import { useState } from 'react';
import { CheckCircle2, GitCompare, XCircle } from 'lucide-react';
import type { DiffReviewTask } from '../../types/course.ts';
import { validateDiffReview, type ValidationResult } from '../../state/questLogic.ts';

interface Props {
  task: DiffReviewTask;
  alreadySolved: boolean;
  onSolved: () => void;
}

export function DiffReviewExercise({ task, alreadySolved, onSolved }: Props) {
  const [selectedLines, setSelectedLines] = useState<number[]>(
    alreadySolved ? task.lines.filter((l) => l.isBug).map((l) => l.num) : [],
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(
    alreadySolved
      ? (task.followUpQuestion?.options.find((o) => o.correct)?.id ?? null)
      : null,
  );
  const [result, setResult] = useState<ValidationResult | null>(
    alreadySolved ? { passed: true, feedback: task.successSummary } : null,
  );

  const toggleLine = (num: number) => {
    setResult(null);
    setSelectedLines((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num],
    );
  };

  const check = () => {
    const res = validateDiffReview(selectedLines, selectedOption, task);
    setResult(res);
    if (res.passed) onSolved();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-200">
            <GitCompare className="h-4 w-4 text-sky-400" />
            {task.fileName}
          </div>
          <span className="text-[11px] text-slate-400">
            Нажми на проблемные строки · выбрано: {selectedLines.length}
          </span>
        </div>
        <div className="border-b border-slate-800 bg-slate-900/50 px-4 py-2 text-xs text-slate-300">
          {task.contextPrompt}
        </div>
        <div className="terminal-scroll overflow-x-auto py-2 font-mono text-xs">
          {task.lines.map((line) => {
            const isSelected = selectedLines.includes(line.num);
            const prefix = line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ';
            const bgClass = isSelected
              ? 'bg-amber-500/25 ring-1 ring-inset ring-amber-400/70'
              : line.type === 'add'
                ? 'bg-emerald-950/45 hover:bg-emerald-950/75'
                : line.type === 'remove'
                  ? 'bg-rose-950/45 hover:bg-rose-950/75'
                  : 'hover:bg-slate-900';

            return (
              <button
                key={line.num}
                type="button"
                onClick={() => toggleLine(line.num)}
                className={`flex w-full items-start gap-3 px-4 py-1 text-left transition ${bgClass}`}
              >
                <span className="w-6 shrink-0 select-none text-right text-slate-500">
                  {line.num}
                </span>
                <span
                  className={`w-3 shrink-0 select-none font-bold ${
                    line.type === 'add'
                      ? 'text-emerald-400'
                      : line.type === 'remove'
                        ? 'text-rose-400'
                        : 'text-slate-600'
                  }`}
                >
                  {prefix}
                </span>
                <span
                  className={`flex-1 whitespace-pre ${
                    line.type === 'add'
                      ? 'text-emerald-200'
                      : line.type === 'remove'
                        ? 'text-rose-200'
                        : 'text-slate-300'
                  }`}
                >
                  {line.text}
                </span>
                {isSelected && (
                  <span className="shrink-0 rounded bg-amber-400/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                    помечено
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {task.followUpQuestion && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            {task.followUpQuestion.question}
          </div>
          <div className="space-y-2">
            {task.followUpQuestion.options.map((opt) => {
              const active = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setSelectedOption(opt.id);
                  }}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-100'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800'
                  }`}
                >
                  <span
                    className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 ${
                      active
                        ? 'border-indigo-600 bg-indigo-600'
                        : 'border-slate-400 dark:border-slate-500'
                    }`}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={check}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Проверить ревью
        </button>

        {result && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
              result.passed
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/35 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/35 dark:text-rose-200'
            }`}
          >
            {result.passed ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            )}
            <div>
              <div>{result.feedback}</div>
              {result.passed && (
                <ul className="mt-2 space-y-1 text-xs opacity-90">
                  {task.lines
                    .filter((l) => l.isBug && l.explanation)
                    .map((l) => (
                      <li key={l.num}>
                        • Строка {l.num}: {l.explanation}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
