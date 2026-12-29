import { useState } from 'react';
import { Check, Copy, Download, Trash2, Upload, X } from 'lucide-react';
import { useCourse } from '../state/CourseContext.tsx';

interface ProgressModalProps {
  open: boolean;
  onClose: () => void;
}

export function ProgressModal({ open, onClose }: ProgressModalProps) {
  const { progress, totalXp, exportProgressJson, importProgressJson, resetProgress } = useCourse();
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgressJson());
      setCopied(true);
      setMessage({ kind: 'ok', text: 'Прогресс скопирован в буфер обмена.' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage({ kind: 'err', text: 'Не удалось скопировать автоматически. Используй кнопку скачивания.' });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportProgressJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claude-course-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ kind: 'ok', text: 'Файл прогресса скачан.' });
  };

  const handleImport = () => {
    const res = importProgressJson(importText);
    if (res.ok) {
      setImportText('');
      setMessage({ kind: 'ok', text: 'Прогресс успешно восстановлен!' });
    } else {
      setMessage({ kind: 'err', text: res.error ?? 'Ошибка импорта.' });
    }
  };

  const handleReset = () => {
    resetProgress();
    setConfirmReset(false);
    setMessage({ kind: 'ok', text: 'Прогресс сброшен. Можно начать курс сначала.' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Сохранение и перенос прогресса
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Прогресс хранится прямо в этом браузере. Экспортируй JSON, чтобы перенести его на другой компьютер или телефон.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-slate-800/60">
          <div>
            <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
              {progress.readLectures.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Лекций</div>
          </div>
          <div>
            <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {progress.solvedTasks.length}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Задач</div>
          </div>
          <div>
            <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400">
              {totalXp}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">XP</div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            <Download className="h-4 w-4" /> Скачать .json
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Скопировано' : 'Копировать JSON'}
          </button>
        </div>

        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Импортировать из JSON-строки
          </label>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder='Вставь ранее сохранённый JSON прогресса...'
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          />
          <button
            type="button"
            onClick={handleImport}
            disabled={!importText.trim()}
            className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-40 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
          >
            <Upload className="h-3.5 w-3.5" /> Восстановить прогресс
          </button>
        </div>

        {message && (
          <div
            className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
              message.kind === 'ok'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Сбросить весь прогресс
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-rose-600 dark:text-rose-400">Точно сбросить?</span>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Да, сбросить
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Отмена
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
