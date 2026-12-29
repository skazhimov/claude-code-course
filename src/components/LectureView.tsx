import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  GitCompare,
  Lightbulb,
  Lock,
  MessageSquareText,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Lecture, LectureBlock, LevelData } from '../types/course.ts';
import { CHARACTERS } from '../content/characters.ts';
import { CharacterAvatar } from './CharacterAvatar.tsx';
import { useCourse } from '../state/CourseContext.tsx';
import {
  getLevelTasksForLecture,
  isLectureComplete,
  isLevelTestUnlocked,
} from '../state/questLogic.ts';
import { renderRichText } from '../utils/richText.tsx';
import { DiagramBlock } from './blocks/DiagramBlock.tsx';
import { CarouselBlock } from './blocks/CarouselBlock.tsx';

function renderBlock(block: LectureBlock, idx: number) {
  switch (block.type) {
    case 'heading':
      return (
        <h2
          key={idx}
          className="mt-9 mb-3 flex items-center gap-2.5 text-xl font-extrabold text-slate-900 dark:text-white"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {block.number}
          </span>
          <span>{block.text}</span>
        </h2>
      );

    case 'dialogue': {
      const ch = CHARACTERS[block.speaker];
      if (block.speaker === 'narrator') {
        return (
          <p
            key={idx}
            className="my-4 rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-4 py-3 text-sm italic text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400"
          >
            {renderRichText(block.text)}
          </p>
        );
      }
      return (
        <div
          key={idx}
          className={`my-4 flex gap-3.5 rounded-2xl border p-4 ${ch.accentBg} ${ch.accentBorder}`}
        >
          <CharacterAvatar id={block.speaker} size="md" />
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-baseline gap-2">
              <span className={`text-sm font-bold ${ch.nameColor}`}>{ch.name}</span>
              {block.emotion && (
                <span className="text-[11px] italic text-slate-500 dark:text-slate-400">
                  ({block.emotion})
                </span>
              )}
            </div>
            <div className={`text-base leading-relaxed ${ch.accentText}`}>
              {renderRichText(block.text)}
            </div>
          </div>
        </div>
      );
    }

    case 'paragraph':
      return (
        <p
          key={idx}
          className="my-3.5 text-base leading-relaxed text-slate-700 dark:text-slate-300"
        >
          {renderRichText(block.text)}
        </p>
      );

    case 'callout': {
      const styles = {
        tip: 'border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-800/70 dark:bg-sky-950/35 dark:text-sky-100',
        analogy:
          'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-100',
        'key-idea':
          'border-indigo-200 bg-indigo-50 text-indigo-950 dark:border-indigo-800/70 dark:bg-indigo-950/35 dark:text-indigo-100',
        warning:
          'border-orange-200 bg-orange-50 text-orange-950 dark:border-orange-800/70 dark:bg-orange-950/35 dark:text-orange-100',
        danger:
          'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-100',
      }[block.variant];

      const Icon =
        block.variant === 'warning' || block.variant === 'danger'
          ? AlertTriangle
          : block.variant === 'key-idea'
            ? Sparkles
            : Lightbulb;

      return (
        <div key={idx} className={`my-5 rounded-2xl border p-4 ${styles}`}>
          <div className="mb-1 flex items-center gap-2 text-sm font-bold">
            <Icon className="h-4 w-4 shrink-0" />
            <span>{block.title}</span>
          </div>
          <div className="text-sm leading-relaxed opacity-95">{renderRichText(block.text)}</div>
        </div>
      );
    }

    case 'diagram':
      return <DiagramBlock key={idx} block={block} />;

    case 'carousel':
      return <CarouselBlock key={idx} block={block} />;

    case 'code':
      return (
        <div
          key={idx}
          className="my-5 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs">
            <span className="font-mono font-semibold text-slate-200">{block.title}</span>
            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
              {block.language}
            </span>
          </div>
          <pre className="terminal-scroll overflow-x-auto p-4 font-mono text-xs leading-relaxed text-emerald-100">
            {block.code}
          </pre>
          {block.caption && (
            <div className="border-t border-slate-800 bg-slate-900/60 px-4 py-2 text-xs text-slate-400">
              {block.caption}
            </div>
          )}
        </div>
      );

    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <div key={idx} className="my-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          {block.title && (
            <div className="mb-2 text-sm font-bold text-slate-900 dark:text-white">
              {block.title}
            </div>
          )}
          <Tag
            className={`space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 ${
              block.ordered ? 'list-decimal' : 'list-disc'
            }`}
          >
            {block.items.map((item, i) => (
              <li key={i}>{renderRichText(item)}</li>
            ))}
          </Tag>
        </div>
      );
    }
  }
}

interface LectureViewProps {
  level: LevelData;
  lecture: Lecture;
  onNavigate: (hash: string) => void;
}

export function LectureView({ level, lecture, onNavigate }: LectureViewProps) {
  const { progress, markLectureRead } = useCourse();
  const lectures = level.lectures ?? [];
  const currentIndex = lectures.findIndex((l) => l.id === lecture.id);
  const prevLecture = currentIndex > 0 ? lectures[currentIndex - 1] : null;
  const nextLecture = currentIndex < lectures.length - 1 ? lectures[currentIndex + 1] : null;

  const isRead = progress.readLectures.includes(lecture.id);
  const lectureTasks = getLevelTasksForLecture(level, lecture.id);
  const solvedCount = lectureTasks.filter((t) => progress.solvedTasks.includes(t.id)).length;
  const complete = isLectureComplete(lecture.id, progress, level);
  const testUnlocked = isLevelTestUnlocked(level, progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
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
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200">Лекция {lecture.order}</span>
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:p-10">
        <div className="mb-6 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            <span>Уровень {level.number} · Лекция {lecture.order}</span>
            <span className="text-slate-300 dark:text-slate-600">•</span>
            <span className="text-slate-500 dark:text-slate-400">~{lecture.durationMin} мин чтения</span>
            {isRead && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold normal-case text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Прочитано (+10 XP)
              </span>
            )}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {lecture.title}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{lecture.subtitle}</p>
        </div>

        <div>{lecture.blocks.map((block, idx) => renderBlock(block, idx))}</div>

        {/* Mark read action */}
        <div className="mt-10 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isRead ? 'Лекция отмечена как прочитанная!' : 'Дочитал(а) лекцию до конца?'}
              </div>
              <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {isRead
                  ? lectureTasks.length > 0
                    ? `Теперь реши прикреплённые задачи (${solvedCount}/${lectureTasks.length}), чтобы открыть продолжение.`
                    : 'Можно переходить дальше.'
                  : 'Отметь прочтение, чтобы получить +10 XP и выполнить условие квеста.'}
              </div>
            </div>
            <button
              type="button"
              disabled={isRead}
              onClick={() => markLectureRead(lecture.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
                isRead
                  ? 'cursor-default bg-emerald-600 text-white'
                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isRead ? 'Прочитано ✓' : 'Я прочитал(а) лекцию'}
            </button>
          </div>
        </div>
      </article>

      {/* Tasks attached to this lecture */}
      {lectureTasks.length > 0 && (
        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Практика к этой лекции
            </h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Решено: {solvedCount}/{lectureTasks.length}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {lectureTasks.map((task) => {
              const solved = progress.solvedTasks.includes(task.id);
              const KindIcon =
                task.kind === 'terminal'
                  ? Terminal
                  : task.kind === 'builder'
                    ? Code2
                    : task.kind === 'diff-review'
                      ? GitCompare
                      : MessageSquareText;

              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => onNavigate(`#/level/${level.number}/task/${task.id}`)}
                  className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                    solved
                      ? 'border-emerald-300 bg-emerald-50/60 hover:border-emerald-400 dark:border-emerald-800/70 dark:bg-emerald-950/25 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/45'
                      : 'border-slate-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-white dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-indigo-500 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        task.difficulty === 'EASY'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : task.difficulty === 'MEDIUM'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {task.difficulty}
                    </span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      +{task.xp} XP
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    {solved ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <KindIcon className="h-4 w-4 shrink-0 text-indigo-500" />
                    )}
                    <span>{task.title}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {renderRichText(task.brief)}
                  </p>
                  <div className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {solved ? 'Посмотреть решение →' : 'Открыть задачу →'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Navigation Footer */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {prevLecture ? (
          <button
            type="button"
            onClick={() => onNavigate(`#/level/${level.number}/lecture/${prevLecture.id}`)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" /> Лекция {prevLecture.order}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate(`#/level/${level.number}`)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" /> К списку лекций
          </button>
        )}

        {nextLecture ? (
          <button
            type="button"
            disabled={!complete}
            onClick={() => complete && onNavigate(`#/level/${level.number}/lecture/${nextLecture.id}`)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              complete
                ? 'bg-indigo-600 text-white hover:bg-indigo-500'
                : 'cursor-not-allowed border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {complete ? (
              <>
                Следующая лекция ({nextLecture.order}) <ArrowRight className="h-4 w-4" />
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Осталось: {!isRead ? 'прочитать лекцию' : ''}
                {!isRead && solvedCount < lectureTasks.length ? ' и ' : ''}
                {solvedCount < lectureTasks.length
                  ? `решить задачи (${solvedCount}/${lectureTasks.length})`
                  : ''}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            disabled={!testUnlocked}
            onClick={() => testUnlocked && onNavigate(`#/level/${level.number}/test`)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              testUnlocked
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'cursor-not-allowed border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            {testUnlocked ? (
              <>
                <ClipboardCheck className="h-4 w-4" /> К итоговому тесту уровня
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" /> Заверши все лекции и задачи уровня
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
