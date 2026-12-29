import type {
  BuilderTask,
  CourseProgress,
  DiffReviewTask,
  LevelData,
  ScenarioTask,
  Task,
} from '../types/course.ts';

export const PROGRESS_STORAGE_KEY = 'claude_course_progress_v1';
export const THEME_STORAGE_KEY = 'claude_course_theme';

export function createInitialProgress(): CourseProgress {
  return {
    version: 1,
    readLectures: [],
    solvedTasks: [],
    testResults: {},
    xp: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function getLevelTasksForLecture(level: LevelData, lectureId: string): Task[] {
  return (level.tasks ?? []).filter((t) => t.lectureId === lectureId);
}

export function isLevelUnlocked(
  levelNumber: number,
  progress: CourseProgress,
  levels: LevelData[],
): boolean {
  const target = levels.find((l) => l.number === levelNumber);
  if (!target || target.status !== 'available') return false;
  if (levelNumber === 1) return true;

  const prev = levels.find((l) => l.number === levelNumber - 1);
  if (!prev || prev.status !== 'available') return false;

  const prevTest = progress.testResults[prev.id];
  return Boolean(prevTest?.passed);
}

export function isLectureComplete(
  lectureId: string,
  progress: CourseProgress,
  level: LevelData,
): boolean {
  if (!progress.readLectures.includes(lectureId)) return false;
  const tasks = getLevelTasksForLecture(level, lectureId);
  return tasks.every((t) => progress.solvedTasks.includes(t.id));
}

export function isLectureUnlocked(
  levelId: string,
  lectureIndex: number,
  progress: CourseProgress,
  level: LevelData,
  levels?: LevelData[],
): boolean {
  if (level.id !== levelId || level.status !== 'available') return false;
  if (levels && !isLevelUnlocked(level.number, progress, levels)) return false;

  const lectures = level.lectures ?? [];
  if (lectureIndex < 0 || lectureIndex >= lectures.length) return false;
  if (lectureIndex === 0) return true;

  const prevLecture = lectures[lectureIndex - 1];
  return isLectureComplete(prevLecture.id, progress, level);
}

export function isTaskUnlocked(
  task: Task,
  progress: CourseProgress,
  level: LevelData,
  levels?: LevelData[],
): boolean {
  const lectures = level.lectures ?? [];
  const lectureIndex = lectures.findIndex((l) => l.id === task.lectureId);
  if (lectureIndex === -1) return false;
  return isLectureUnlocked(level.id, lectureIndex, progress, level, levels);
}

export function isLevelTestUnlocked(
  level: LevelData,
  progress: CourseProgress,
  levels?: LevelData[],
): boolean {
  if (level.status !== 'available' || !level.test) return false;
  if (levels && !isLevelUnlocked(level.number, progress, levels)) return false;

  const lectures = level.lectures ?? [];
  const tasks = level.tasks ?? [];
  if (lectures.length === 0) return false;

  const allLecturesRead = lectures.every((l) => progress.readLectures.includes(l.id));
  const allTasksSolved = tasks.every((t) => progress.solvedTasks.includes(t.id));
  return allLecturesRead && allTasksSolved;
}

export function getLevelCompletionStats(level: LevelData, progress: CourseProgress) {
  const lectures = level.lectures ?? [];
  const tasks = level.tasks ?? [];
  const readCount = lectures.filter((l) => progress.readLectures.includes(l.id)).length;
  const solvedCount = tasks.filter((t) => progress.solvedTasks.includes(t.id)).length;
  const testResult = progress.testResults[level.id];
  const testPassed = Boolean(testResult?.passed);

  const totalUnits = lectures.length + tasks.length + (level.test ? 1 : 0);
  const doneUnits = readCount + solvedCount + (testPassed ? 1 : 0);
  const percent = totalUnits === 0 ? 0 : Math.round((doneUnits / totalUnits) * 100);

  return {
    totalLectures: lectures.length,
    readCount,
    totalTasks: tasks.length,
    solvedCount,
    testPassed,
    testScore: testResult?.bestScore ?? null,
    percent,
    isFullyCompleted:
      lectures.length > 0 &&
      readCount === lectures.length &&
      solvedCount === tasks.length &&
      testPassed,
  };
}

export function calculateTotalXp(progress: CourseProgress, levels: LevelData[]): number {
  let xp = 0;
  for (const level of levels) {
    if (level.status !== 'available') continue;
    for (const lecture of level.lectures ?? []) {
      if (progress.readLectures.includes(lecture.id)) {
        xp += 10;
      }
    }
    for (const task of level.tasks ?? []) {
      if (progress.solvedTasks.includes(task.id)) {
        xp += task.xp;
      }
    }
    if (level.test && progress.testResults[level.id]?.passed) {
      xp += level.test.xp;
    }
  }
  return xp;
}

export function getNextAction(
  progress: CourseProgress,
  levels: LevelData[],
): { label: string; hash: string; subtitle: string } {
  const available = levels.filter((l) => l.status === 'available');

  for (const level of available) {
    if (!isLevelUnlocked(level.number, progress, levels)) break;

    const lectures = level.lectures ?? [];
    for (const lecture of lectures) {
      if (!progress.readLectures.includes(lecture.id)) {
        return {
          label: progress.readLectures.length === 0 ? 'Начать обучение' : 'Продолжить обучение',
          hash: `#/level/${level.number}/lecture/${lecture.id}`,
          subtitle: `Уровень ${level.number} · Лекция ${lecture.order}: ${lecture.title}`,
        };
      }
      const lectureTasks = getLevelTasksForLecture(level, lecture.id);
      const nextTask = lectureTasks.find((t) => !progress.solvedTasks.includes(t.id));
      if (nextTask) {
        return {
          label: 'Решить следующую задачу',
          hash: `#/level/${level.number}/task/${nextTask.id}`,
          subtitle: `Уровень ${level.number} · Практика: ${nextTask.title}`,
        };
      }
    }

    if (level.test && !progress.testResults[level.id]?.passed) {
      return {
        label: 'Сдать тест уровня',
        hash: `#/level/${level.number}/test`,
        subtitle: `Уровень ${level.number} · Итоговый тест (${level.test.passThreshold}%+)`,
      };
    }
  }

  return {
    label: 'Открыть карту курса',
    hash: '#/',
    subtitle: 'Все доступные уровни пройдены! Продолжение — в этапах 2–4.',
  };
}

export function normalizeTerminalCommand(input: string): string {
  return input
    .trim()
    .replace(/^\$\s+/, '')
    .replace(/\s+/g, ' ');
}

export function validateTerminalInput(
  input: string,
  acceptedPatterns: string[],
): boolean {
  const normalized = normalizeTerminalCommand(input);
  if (!normalized) return false;
  return acceptedPatterns.some((pattern) => {
    try {
      return new RegExp(pattern, 'i').test(normalized);
    } catch {
      return normalized.toLowerCase() === pattern.toLowerCase();
    }
  });
}

export interface ValidationResult {
  passed: boolean;
  feedback: string;
  ruleResults?: { id: string; label: string; passed: boolean }[];
}

export function validateBuilderAssemble(
  selectedIds: string[],
  task: Extract<BuilderTask, { mode: 'assemble' }>,
): ValidationResult {
  const extras = selectedIds.filter((id) => !task.requiredIds.includes(id));
  if (extras.length > 0) {
    const firstExtra = extras[0];
    const reason =
      task.distractorFeedback[firstExtra] ??
      'Выбран лишний блок, который не подходит для этой задачи.';
    return { passed: false, feedback: reason };
  }

  const missing = task.requiredIds.filter((id) => !selectedIds.includes(id));
  if (missing.length > 0) {
    return {
      passed: false,
      feedback: `Не хватает ещё ${missing.length} обязательных блок(а/ов). Сверься со смыслом задачи и подсказкой.`,
    };
  }

  if (task.ordered) {
    const inOrder = task.requiredIds.every((id, idx) => selectedIds[idx] === id);
    if (!inOrder) {
      return {
        passed: false,
        feedback:
          'Все нужные блоки выбраны, но их порядок нарушен. Подумай, какой шаг должен идти первым, а какой — следующим.',
      };
    }
  }

  return { passed: true, feedback: task.successSummary };
}

export function validateBuilderEditor(
  text: string,
  task: Extract<BuilderTask, { mode: 'editor' }>,
): ValidationResult {
  const value = text.trim();
  const ruleResults = task.rules.map((rule) => {
    let ok = true;
    if (rule.minLength && value.length < rule.minLength) {
      ok = false;
    }
    if (ok && rule.mustMatch) {
      for (const pat of rule.mustMatch) {
        const re = new RegExp(pat, 'im');
        if (!re.test(value)) {
          ok = false;
          break;
        }
      }
    }
    if (ok && rule.mustNotMatch) {
      for (const pat of rule.mustNotMatch) {
        const re = new RegExp(pat, 'im');
        if (re.test(value)) {
          ok = false;
          break;
        }
      }
    }
    return { id: rule.id, label: rule.label, passed: ok };
  });

  const failed = ruleResults.filter((r) => !r.passed);
  if (failed.length > 0) {
    return {
      passed: false,
      feedback: `Пока не выполнены пункты: ${failed.map((f) => f.label).join('; ')}.`,
      ruleResults,
    };
  }

  return {
    passed: true,
    feedback: task.successSummary,
    ruleResults,
  };
}

export function validateDiffReview(
  selectedLines: number[],
  selectedOptionId: string | null,
  task: DiffReviewTask,
): ValidationResult {
  const bugLines = task.lines.filter((l) => l.isBug).map((l) => l.num);
  const selectedWrong = selectedLines.filter((n) => !bugLines.includes(n));
  const missingBugs = bugLines.filter((n) => !selectedLines.includes(n));

  if (selectedWrong.length > 0) {
    return {
      passed: false,
      feedback: `Строка ${selectedWrong[0]} не содержит ошибки — оставь её без выделения и проверь подозрительные изменения внимательнее.`,
    };
  }

  if (missingBugs.length > 0) {
    return {
      passed: false,
      feedback: `Отмечены не все проблемные строки (осталось найти: ${missingBugs.length}). Нажми прямо на строки с ошибкой в diff.`,
    };
  }

  if (task.followUpQuestion) {
    if (!selectedOptionId) {
      return {
        passed: false,
        feedback: 'Отличные находки в diff! Теперь выбери правильное действие в вопросе ниже.',
      };
    }
    const chosen = task.followUpQuestion.options.find((o) => o.id === selectedOptionId);
    if (!chosen || !chosen.correct) {
      return {
        passed: false,
        feedback: chosen?.feedback ?? 'Выбран неверный вариант решения. Попробуй другой.',
      };
    }
  }

  return { passed: true, feedback: task.successSummary };
}

export function validateScenario(
  selectedIds: string[],
  task: ScenarioTask,
): ValidationResult {
  if (selectedIds.length === 0) {
    return { passed: false, feedback: 'Сначала выбери вариант ответа.' };
  }

  const correctIds = task.options.filter((o) => o.correct).map((o) => o.id);
  const wrongChosen = selectedIds.find((id) => !correctIds.includes(id));

  if (wrongChosen) {
    const opt = task.options.find((o) => o.id === wrongChosen);
    return {
      passed: false,
      feedback: opt?.feedback ?? 'Это не лучший вариант. Подумай ещё раз.',
    };
  }

  if (selectedIds.length !== correctIds.length) {
    return {
      passed: false,
      feedback: `Ты на верном пути, но нужно отметить все верные варианты (осталось: ${correctIds.length - selectedIds.length}).`,
    };
  }

  return { passed: true, feedback: task.successSummary };
}

export function validateImportedProgress(raw: unknown): CourseProgress | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.readLectures) || !Array.isArray(obj.solvedTasks)) {
    return null;
  }
  const readLectures = obj.readLectures.filter((x): x is string => typeof x === 'string');
  const solvedTasks = obj.solvedTasks.filter((x): x is string => typeof x === 'string');
  const testResults: CourseProgress['testResults'] = {};

  if (obj.testResults && typeof obj.testResults === 'object') {
    for (const [k, v] of Object.entries(obj.testResults as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        const tr = v as Record<string, unknown>;
        if (typeof tr.score === 'number' && typeof tr.passed === 'boolean') {
          testResults[k] = {
            score: tr.score,
            passed: tr.passed,
            attempts: typeof tr.attempts === 'number' ? tr.attempts : 1,
            bestScore: typeof tr.bestScore === 'number' ? tr.bestScore : tr.score,
            lastAnswers:
              tr.lastAnswers && typeof tr.lastAnswers === 'object'
                ? (tr.lastAnswers as Record<string, string>)
                : {},
          };
        }
      }
    }
  }

  return {
    version: 1,
    readLectures: Array.from(new Set(readLectures)),
    solvedTasks: Array.from(new Set(solvedTasks)),
    testResults,
    xp: typeof obj.xp === 'number' ? obj.xp : 0,
    updatedAt: new Date().toISOString(),
  };
}
