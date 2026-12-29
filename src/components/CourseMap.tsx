import { useState } from 'react';
import {
  ArrowRight,
  Blocks,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  FlaskConical,
  Gauge,
  GitBranch,
  Layers,
  Lock,
  MonitorCog,
  Plug,
  Rocket,
  RotateCcw,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Users,
  Webhook,
} from 'lucide-react';
import { ALL_LEVELS } from '../content/levels/index.ts';
import { CHARACTERS } from '../content/characters.ts';
import { useCourse } from '../state/CourseContext.tsx';
import {
  getLevelCompletionStats,
  getNextAction,
  isLevelUnlocked,
} from '../state/questLogic.ts';

const ICONS: Record<string, typeof Rocket> = {
  Rocket,
  MonitorCog,
  RotateCcw,
  Sparkles,
  Blocks,
  Users,
  Plug,
  Webhook,
  Bot,
  FileText,
  Gauge,
  ShieldCheck,
  GitBranch,
  FlaskConical,
  SearchCheck,
  Layers,
};

interface CourseMapProps {
  onNavigate: (hash: string) => void;
  lockedNotice: string | null;
}

export function CourseMap({ onNavigate, lockedNotice }: CourseMapProps) {
  const { progress, totalXp } = useCourse();
  const [expandedRoadmapId, setExpandedRoadmapId] = useState<string | null>(null);

  const availableLevels = ALL_LEVELS.filter((l) => l.status === 'available');
  const comingSoonLevels = ALL_LEVELS.filter((l) => l.status === 'coming_soon');

  const totalLectures = availableLevels.reduce((acc, l) => acc + (l.lectures?.length ?? 0), 0);
  const totalTasks = availableLevels.reduce((acc, l) => acc + (l.tasks?.length ?? 0), 0);
  const nextAction = getNextAction(progress, ALL_LEVELS);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {lockedNotice && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
          <Lock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{lockedNotice}</span>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-indigo-600 via-violet-600 to-slate-900 p-7 text-white shadow-xl shadow-indigo-950/15 sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Бесплатный курс для новичков в нейросетях · Строгий квест
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Claude Code с нуля — от первого запуска до AI-разработчика
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-indigo-100 sm:text-base">
            Учись на живых диалогах стажёра Саши и наставников Игоря и Киры. Все задания проходят прямо в браузерном симуляторе — без оплаты, установок и регистрации.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(nextAction.hash)}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
            >
              {nextAction.label}
              <ArrowRight className="h-4 w-4" />
            </button>
            <div className="text-xs text-indigo-100/90">{nextAction.subtitle}</div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
            <div className="text-2xl font-extrabold">16</div>
            <div className="text-xs text-indigo-100">уровней в программе</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
            <div className="text-2xl font-extrabold">
              {progress.readLectures.length}/{totalLectures}
            </div>
            <div className="text-xs text-indigo-100">лекций пройдено</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
            <div className="text-2xl font-extrabold">
              {progress.solvedTasks.length}/{totalTasks}
            </div>
            <div className="text-xs text-indigo-100">задач решено</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-3.5 backdrop-blur">
            <div className="text-2xl font-extrabold">{totalXp}</div>
            <div className="text-xs text-indigo-100">накоплено XP</div>
          </div>
        </div>
      </section>

      {/* Characters strip */}
      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {(['sasha', 'igor', 'kira'] as const).map((id) => {
          const ch = CHARACTERS[id];
          return (
            <div
              key={id}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-base font-extrabold text-white shadow-sm ${ch.avatarBg}`}
              >
                {ch.avatarInitials}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{ch.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{ch.role}</div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Available Levels */}
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Доступные уровни (Этап 1: База и инструменты)
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Строгий квест: следующий уровень открывается после всех лекций, задач и теста уровня ≥ 80%.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {availableLevels.map((level) => {
            const Icon = ICONS[level.icon] ?? Rocket;
            const unlocked = isLevelUnlocked(level.number, progress, ALL_LEVELS);
            const stats = getLevelCompletionStats(level, progress);

            return (
              <button
                key={level.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onNavigate(`#/level/${level.number}`)}
                className={`group flex flex-col rounded-2xl border p-6 text-left transition ${
                  unlocked
                    ? 'border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500'
                    : 'cursor-not-allowed border-slate-200/80 bg-slate-100/80 opacity-75 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                        stats.isFullyCompleted
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : unlocked
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                      }`}
                    >
                      {unlocked ? <Icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                        Уровень {level.number}
                        {level.projectName && (
                          <span className="ml-2 font-medium normal-case text-slate-500 dark:text-slate-400">
                            · {level.projectName}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                        {level.title}
                      </h3>
                    </div>
                  </div>

                  {stats.isFullyCompleted ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Пройден
                    </span>
                  ) : !unlocked ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Закрыт
                    </span>
                  ) : null}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {level.summary}
                </p>

                <div className="mt-5 w-full">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>
                      Лекции: {stats.readCount}/{stats.totalLectures} · Задачи: {stats.solvedCount}/{stats.totalTasks} · Тест:{' '}
                      {stats.testPassed ? `${stats.testScore}% ✓` : 'не сдан'}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-200">{stats.percent}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        stats.isFullyCompleted ? 'bg-emerald-500' : 'bg-indigo-600 dark:bg-indigo-500'
                      }`}
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex w-full items-center justify-between text-xs font-semibold">
                  <span className={unlocked ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}>
                    {unlocked
                      ? stats.percent > 0
                        ? 'Открыть и продолжить →'
                        : 'Начать уровень →'
                      : `Сначала сдай тест уровня ${level.number - 1} на ≥ 80%`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Roadmap Levels 5–16 */}
      <section className="mt-12">
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Дорожная карта: уровни 5–16
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Эти модули уже спроектированы и будут добавлены следующими этапами — нажми на любой, чтобы посмотреть программу.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {comingSoonLevels.map((level) => {
            const Icon = ICONS[level.icon] ?? Layers;
            const expanded = expandedRoadmapId === level.id;
            return (
              <div
                key={level.id}
                className="rounded-2xl border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                        Уровень {level.number}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {level.title}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> {level.stageLabel ?? 'Скоро'}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {level.summary}
                </p>

                <button
                  type="button"
                  onClick={() => setExpandedRoadmapId(expanded ? null : level.id)}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  {expanded ? 'Скрыть темы' : 'Посмотреть темы'}
                  {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>

                {expanded && (
                  <ul className="mt-2.5 space-y-1 border-t border-slate-100 pt-2.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                    {level.plannedTopics.map((topic, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-400" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
