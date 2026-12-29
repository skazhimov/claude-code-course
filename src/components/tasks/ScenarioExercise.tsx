import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { ScenarioTask } from '../../types/course.ts';
import { validateScenario, type ValidationResult } from '../../state/questLogic.ts';

interface Props {
  task: ScenarioTask;
  alreadySolved: boolean;
  onSolved: () => void;
}

export function ScenarioExercise({ task, alreadySolved, onSolved }: Props) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    alreadySolved ? task.options.filter((o) => o.correct).map((o) => o.id) : [],
  );
  const [result, setResult] = useState<ValidationResult | null>(
    alreadySolved ? { passed: true, feedback: task.successSummary } : null,
  );

  const toggle = (id: string) => {
    setResult(null);
    if (task.multiSelect) {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const check = () => {
    const res = validateScenario(selectedIds, task);
    setResult(res);
    if (res.passed) onSolved();
  };

  return (
    <div className="space-y-4">
      {task.contextBox && (
        <div className="rounded-2xl border border-slate-700 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-amber-400">
            {task.contextBox.title}
          </div>
          <div className="space-y-1 leading-relaxed">
            {task.contextBox.content.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{task.question}</h4>
          {task.multiSelect && (
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
              Можно выбрать несколько
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          {task.options.map((opt) => {
            const active = selectedIds.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggle(opt.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-100'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-[11px] font-bold ${
                    task.multiSelect ? 'rounded-md' : 'rounded-full'
                  } ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                  }`}
                >
                  {active ? '✓' : ''}
                </span>
                <span className="leading-snug">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={check}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Проверить ответ
          </button>
        </div>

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
            <span>{result.feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}
