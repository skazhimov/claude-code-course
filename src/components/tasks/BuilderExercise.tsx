import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, FileCode, RotateCcw, XCircle } from 'lucide-react';
import type { BuilderTask } from '../../types/course.ts';
import {
  validateBuilderAssemble,
  validateBuilderEditor,
  type ValidationResult,
} from '../../state/questLogic.ts';

interface Props {
  task: BuilderTask;
  alreadySolved: boolean;
  onSolved: () => void;
}

export function BuilderExercise({ task, alreadySolved, onSolved }: Props) {
  if (task.mode === 'assemble') {
    return <AssembleMode task={task} alreadySolved={alreadySolved} onSolved={onSolved} />;
  }
  return <EditorMode task={task} alreadySolved={alreadySolved} onSolved={onSolved} />;
}

function AssembleMode({
  task,
  alreadySolved,
  onSolved,
}: {
  task: Extract<BuilderTask, { mode: 'assemble' }>;
  alreadySolved: boolean;
  onSolved: () => void;
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    alreadySolved ? [...task.requiredIds] : [],
  );
  const [result, setResult] = useState<ValidationResult | null>(
    alreadySolved ? { passed: true, feedback: task.successSummary } : null,
  );

  const toggleOption = (id: string) => {
    setResult(null);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    setResult(null);
    setSelectedIds((prev) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const check = () => {
    const res = validateBuilderAssemble(selectedIds, task);
    setResult(res);
    if (res.passed) onSolved();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{task.promptTitle}</h4>
          {task.ordered && (
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
              Важен порядок шагов
            </span>
          )}
        </div>

        <div className="grid gap-2.5">
          {task.options.map((opt) => {
            const active = selectedIds.includes(opt.id);
            const orderNum = selectedIds.indexOf(opt.id) + 1;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleOption(opt.id)}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/80 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/40 dark:text-indigo-100'
                    : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                      active
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                    }`}
                  >
                    {active ? (task.ordered ? orderNum : '✓') : ''}
                  </span>
                  <span className="text-sm leading-snug">{opt.text}</span>
                </div>
                {opt.tag && (
                  <span className="shrink-0 rounded-md bg-slate-200/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                    {opt.tag}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {task.ordered && selectedIds.length > 1 && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              Твой текущий порядок (двигай стрелками):
            </div>
            <div className="space-y-1.5">
              {selectedIds.map((id, idx) => {
                const opt = task.options.find((o) => o.id === id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                  >
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {idx + 1}. {opt?.text}
                    </span>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        aria-label="Поднять выше"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === selectedIds.length - 1}
                        className="rounded p-1 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        aria-label="Опустить ниже"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={check}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Проверить сборку
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedIds([]);
              setResult(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" /> Очистить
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

function EditorMode({
  task,
  alreadySolved,
  onSolved,
}: {
  task: Extract<BuilderTask, { mode: 'editor' }>;
  alreadySolved: boolean;
  onSolved: () => void;
}) {
  const [text, setText] = useState(task.starterCode);
  const [result, setResult] = useState<ValidationResult | null>(
    alreadySolved ? { passed: true, feedback: task.successSummary } : null,
  );

  const liveChecks = useMemo(
    () => validateBuilderEditor(text, task).ruleResults ?? [],
    [text, task],
  );

  const check = () => {
    const res = validateBuilderEditor(text, task);
    setResult(res);
    if (res.passed) onSolved();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-200">
            <FileCode className="h-4 w-4 text-violet-400" />
            {task.fileName}
          </div>
          <button
            type="button"
            onClick={() => {
              setText(task.starterCode);
              setResult(null);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" /> Исходник
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (result && !result.passed) setResult(null);
          }}
          rows={12}
          spellCheck={false}
          className="terminal-scroll w-full resize-y bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-100 focus:outline-none"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Автоматический чек-лист проверки
        </div>
        <ul className="space-y-2">
          {liveChecks.map((rule) => (
            <li
              key={rule.id}
              className={`flex items-center gap-2 text-sm ${
                rule.passed
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {rule.passed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300 dark:border-slate-600" />
              )}
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={check}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Проверить файл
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
