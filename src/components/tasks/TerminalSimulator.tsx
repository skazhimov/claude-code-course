import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import type { TerminalTask } from '../../types/course.ts';
import { validateTerminalInput } from '../../state/questLogic.ts';

interface Props {
  task: TerminalTask;
  alreadySolved: boolean;
  onSolved: () => void;
}

interface LogEntry {
  kind: 'system' | 'input' | 'output' | 'error' | 'ok';
  text: string;
}

export function TerminalSimulator({ task, alreadySolved, onSolved }: Props) {
  const [stepIndex, setStepIndex] = useState(alreadySolved ? task.steps.length : 0);
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    task.initialOutput.map((text) => ({ kind: 'system', text })),
  );
  const endRef = useRef<HTMLDivElement>(null);

  const isDone = stepIndex >= task.steps.length;
  const currentStep = !isDone ? task.steps[stepIndex] : null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [logs]);

  const submitCommand = (rawValue: string) => {
    if (!currentStep) return;
    const value = rawValue.trim();
    if (!value) return;

    const ok = validateTerminalInput(value, currentStep.acceptedPatterns);
    const nextLogs: LogEntry[] = [
      ...logs,
      { kind: 'input', text: `${currentStep.promptLabel} ${value}` },
    ];

    if (ok) {
      for (const line of currentStep.responseLines) {
        nextLogs.push({ kind: 'output', text: line });
      }
      const nextStep = stepIndex + 1;
      if (nextStep >= task.steps.length) {
        nextLogs.push({ kind: 'ok', text: `✓ Задание выполнено: ${task.successSummary}` });
        onSolved();
      }
      setLogs(nextLogs);
      setStepIndex(nextStep);
      setInput('');
    } else {
      nextLogs.push({ kind: 'error', text: `✕ ${currentStep.wrongFeedback}` });
      setLogs(nextLogs);
      setInput('');
    }
  };

  const resetSim = () => {
    setStepIndex(0);
    setInput('');
    setLogs(task.initialOutput.map((text) => ({ kind: 'system', text })));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          </div>
          <TerminalIcon className="ml-2 h-3.5 w-3.5 text-violet-400" />
          <span className="font-mono text-xs text-slate-300">
            claude-simulator — {task.cwd}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] text-slate-400">
            Шаг {Math.min(stepIndex + 1, task.steps.length)}/{task.steps.length}
          </span>
          <button
            type="button"
            onClick={resetSim}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" /> Сбросить
          </button>
        </div>
      </div>

      <div className="terminal-scroll max-h-80 min-h-[200px] overflow-y-auto p-4 font-mono text-xs leading-relaxed">
        {logs.map((entry, idx) => (
          <div
            key={idx}
            className={
              entry.kind === 'input'
                ? 'mt-1.5 font-semibold text-violet-300'
                : entry.kind === 'error'
                  ? 'mt-1 text-rose-400'
                  : entry.kind === 'ok'
                    ? 'mt-2 rounded-lg border border-emerald-700/60 bg-emerald-950/50 px-3 py-2 text-emerald-300'
                    : entry.kind === 'output'
                      ? 'text-slate-200'
                      : 'text-slate-400'
            }
          >
            {entry.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {currentStep && (
        <div className="border-t border-slate-800 bg-slate-900/90 p-4">
          {currentStep.exactChoices && currentStep.exactChoices.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {currentStep.exactChoices.map((choice) => (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => submitCommand(choice.value)}
                  className="rounded-lg border border-violet-500/40 bg-violet-950/50 px-3 py-1.5 font-mono text-xs text-violet-200 transition hover:border-violet-400 hover:bg-violet-900/60"
                >
                  {choice.label}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCommand(input);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 focus-within:border-violet-500"
          >
            <span className="shrink-0 font-mono text-xs font-semibold text-violet-400">
              {currentStep.promptLabel}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={currentStep.hintInput ?? 'Введи команду и нажми Enter...'}
              className="w-full bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500"
            >
              Отправить <CornerDownLeft className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
