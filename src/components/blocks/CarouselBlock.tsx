import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FolderTree,
  FileCode2,
  Terminal,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  MessageSquare,
  Bot,
  GitCompare,
} from 'lucide-react';
import type { CarouselSlide, LectureBlock } from '../../types/course.ts';
import { renderRichText } from '../../utils/richText.tsx';

type CarouselProps = Extract<LectureBlock, { type: 'carousel' }>;

function SlideMockup({ slide }: { slide: CarouselSlide }) {
  switch (slide.visual) {
    case 'vscode-layout':
      return (
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 text-xs text-slate-200 shadow-lg">
          <div className="flex items-center gap-1.5 border-b border-slate-700 bg-slate-800 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="ml-2 font-mono text-[11px] text-slate-400">VS Code — smart-tracker</span>
          </div>
          <div className="grid min-h-[150px] grid-cols-12">
            <div className="col-span-4 border-r border-slate-700 bg-slate-900/90 p-2.5">
              <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase text-slate-400">
                <FolderTree className="h-3 w-3" /> Файлы
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="text-amber-300">spec.md</div>
                <div className="rounded bg-indigo-600/30 px-1 text-indigo-200">checklist.md</div>
                <div className="text-sky-300">test-cases.md</div>
                <div className="text-slate-400">error-log.txt</div>
              </div>
            </div>
            <div className="col-span-8 flex flex-col">
              <div className="flex-1 border-b border-slate-700 p-2.5">
                <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase text-slate-400">
                  <FileCode2 className="h-3 w-3" /> Редактор · checklist.md
                </div>
                <pre className="font-mono text-[11px] leading-relaxed text-emerald-300">
                  {(slide.lines ?? ['# Чек-лист: Счётчик кофе', '- [ ] 0 чашек при старте', '- [ ] 3 чашки — норма']).join('\n')}
                </pre>
              </div>
              <div className="bg-slate-950 p-2.5">
                <div className="flex items-center gap-1 font-mono text-[10px] uppercase text-violet-400">
                  <Terminal className="h-3 w-3" /> Терминал
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-300">
                  $ <span className="text-violet-300">{slide.highlight ?? 'claude'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    case 'chat-vs-agent':
      return (
        <div className="grid gap-3 rounded-xl border border-slate-700 bg-slate-900 p-4 text-xs text-slate-200 md:grid-cols-2">
          <div className="rounded-lg border border-slate-700 bg-slate-800/80 p-3">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-slate-300">
              <MessageSquare className="h-3.5 w-3.5" /> Обычный чат
            </div>
            <div className="space-y-1.5 text-[11px] text-slate-400">
              <div className="rounded bg-slate-700/60 p-2">«Вставь сюда текст ТЗ и лог вручную...»</div>
              <div className="text-rose-300">Не видит папку проекта и не запускает проверки</div>
            </div>
          </div>
          <div className="rounded-lg border border-emerald-700/70 bg-emerald-950/35 p-3">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-emerald-300">
              <Bot className="h-3.5 w-3.5" /> Claude Code (агент)
            </div>
            <div className="space-y-1.5 font-mono text-[11px] text-emerald-100">
              <div>✓ прочитал spec.md, error-log.txt</div>
              <div>✓ спросил разрешение на правку</div>
              <div>✓ обновил отчёт и проверил факты</div>
            </div>
          </div>
        </div>
      );

    case 'trust-dialog':
    case 'permission-prompt':
      return (
        <div className="rounded-xl border border-amber-500/50 bg-slate-950 p-4 font-mono text-xs text-slate-200 shadow-lg">
          <div className="mb-2 flex items-center gap-2 text-amber-400">
            <ShieldAlert className="h-4 w-4" />
            <span className="font-semibold">
              {slide.visual === 'trust-dialog'
                ? 'Do you trust the files in this folder?'
                : 'Запрос разрешения на действие'}
            </span>
          </div>
          <div className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-3 text-[11px] text-slate-300">
            {(slide.lines ?? ['Папка: ~/projects/smart-tracker', 'Действие: создать файл spec.md']).map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            <span className="rounded-md border border-emerald-500/60 bg-emerald-600/20 px-2.5 py-1 text-emerald-300">
              1. Yes, proceed
            </span>
            <span className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-slate-300">
              2. No, exit
            </span>
          </div>
        </div>
      );

    case 'slash-menu':
      return (
        <div className="rounded-xl border border-violet-500/40 bg-slate-950 p-4 font-mono text-xs shadow-lg">
          <div className="mb-2 text-violet-300">&gt; /<span className="term-cursor ml-0.5" /></div>
          <div className="space-y-1 rounded-lg border border-slate-800 bg-slate-900 p-2">
            {(
              slide.lines ?? [
                '/help    — список всех команд',
                '/status  — состояние текущей сессии',
                '/clear   — начать диалог с чистого листа',
                '/resume  — вернуться к прошлой сессии',
                '/rewind  — откатить диалог и файлы назад',
              ]
            ).map((line, idx) => (
              <div
                key={idx}
                className={`rounded px-2 py-1 text-[11px] ${
                  slide.highlight && line.includes(slide.highlight)
                    ? 'bg-violet-600/35 text-violet-100'
                    : 'text-slate-300'
                }`}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      );

    case 'rewind-timeline':
      return (
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          <div className="mb-3 flex items-center gap-2 text-sky-300">
            <RotateCcw className="h-4 w-4" /> Точки сохранения сессии (/rewind)
          </div>
          <div className="space-y-2">
            {(
              slide.lines ?? [
                '● Точка 1: добавлена форма привычки ✓ (работает)',
                '● Точка 2: добавлен счётчик кофе ✓ (работает)',
                '✕ Точка 3: «переделай всё красиво» (сломан стиль)',
              ]
            ).map((line, idx) => {
              const isBad = line.includes('✕');
              return (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 text-[11px] ${
                    isBad
                      ? 'border-rose-700/70 bg-rose-950/40 text-rose-200'
                      : 'border-emerald-800/60 bg-emerald-950/25 text-emerald-200'
                  }`}
                >
                  {line}
                </div>
              );
            })}
          </div>
        </div>
      );

    case 'skill-tree':
      return (
        <div className="rounded-xl border border-indigo-500/40 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          <div className="mb-2 flex items-center gap-2 text-indigo-300">
            <Sparkles className="h-4 w-4" /> Структура навыков проекта
          </div>
          <pre className="leading-relaxed text-slate-300">
            {(
              slide.lines ?? [
                'smart-tracker/',
                '└── .claude/',
                '    └── skills/',
                '        └── review-ui/',
                '            ├── SKILL.md       ← правила и YAML',
                '            └── checklist.md   ← доп. чек-лист',
              ]
            ).join('\n')}
          </pre>
        </div>
      );

    case 'diff-panel':
      return (
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-xs">
          <div className="mb-2 flex items-center gap-2 text-slate-300">
            <GitCompare className="h-4 w-4 text-emerald-400" /> {slide.highlight ?? 'app.js (diff)'}
          </div>
          <div className="space-y-1 text-[11px]">
            {(
              slide.lines ?? [
                '  const limit = 5;',
                '- const mode = "unsafe";',
                '+ const mode = "safe";',
              ]
            ).map((line, i) => (
              <div
                key={i}
                className={`rounded px-2 py-0.5 ${
                  line.startsWith('+')
                    ? 'bg-emerald-950/70 text-emerald-300'
                    : line.startsWith('-')
                      ? 'bg-rose-950/70 text-rose-300'
                      : 'text-slate-400'
                }`}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      );

    case 'terminal-first-run':
    default:
      return (
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-xs text-slate-200 shadow-lg">
          <div className="mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-2 text-[11px] text-slate-400">
            <Terminal className="h-3.5 w-3.5 text-violet-400" />
            <span>terminal — ~/projects</span>
          </div>
          <div className="space-y-1 leading-relaxed">
            {(
              slide.lines ?? [
                '$ claude',
                'Welcome to Claude Code!',
                'Choose theme: Dark / Light',
                '> Готов работать с файлами проекта',
              ]
            ).map((line, idx) => (
              <div
                key={idx}
                className={
                  line.startsWith('$')
                    ? 'text-violet-300'
                    : line.startsWith('>')
                      ? 'text-emerald-300'
                      : 'text-slate-300'
                }
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      );
  }
}

export function CarouselBlock({ block }: { block: CarouselProps }) {
  const [index, setIndex] = useState(0);
  const slides = block.slides;
  const current = slides[index];
  const isFirst = index === 0;
  const isLast = index === slides.length - 1;

  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(slides.length - 1, i + 1));

  return (
    <div className="my-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="text-sm font-semibold text-slate-900 dark:text-white">{block.title}</div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span>
            Шаг {index + 1} из {slides.length}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <h4 className="mb-3 text-center text-base font-bold text-slate-900 dark:text-white">
          {current.title}
        </h4>

        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={prev}
            disabled={isFirst}
            aria-label="Предыдущий слайд"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition sm:h-11 sm:w-11 ${
              isFirst
                ? 'cursor-not-allowed bg-slate-200/70 text-slate-400/50 dark:bg-slate-800/45 dark:text-slate-600'
                : 'bg-indigo-100 text-indigo-600 hover:scale-105 hover:bg-indigo-200 active:scale-95 dark:bg-indigo-500/20 dark:text-indigo-400 dark:hover:bg-indigo-500/35 dark:hover:text-indigo-300'
            }`}
          >
            <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </button>

          <div className="min-w-0 flex-1">
            <SlideMockup slide={current} />
          </div>

          <button
            type="button"
            onClick={next}
            disabled={isLast}
            aria-label="Следующий слайд"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition sm:h-11 sm:w-11 ${
              isLast
                ? 'cursor-not-allowed bg-slate-200/70 text-slate-400/50 dark:bg-slate-800/45 dark:text-slate-600'
                : 'bg-indigo-100 text-indigo-600 hover:scale-105 hover:bg-indigo-200 active:scale-95 dark:bg-indigo-500/20 dark:text-indigo-400 dark:hover:bg-indigo-500/35 dark:hover:text-indigo-300'
            }`}
          >
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Слайд ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 w-2 rounded-full transition-all ${
                i === index
                  ? 'scale-125 bg-indigo-600 dark:bg-indigo-400'
                  : 'bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <p className="mt-3 px-2 text-center text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:px-10">
          {renderRichText(current.caption)}
        </p>
      </div>
    </div>
  );
}
