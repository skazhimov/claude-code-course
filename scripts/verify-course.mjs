import assert from 'node:assert/strict';
import { ALL_LEVELS } from '../src/content/levels/index.ts';
import {
  createInitialProgress,
  isLectureUnlocked,
  isLevelTestUnlocked,
  isLevelUnlocked,
  isTaskUnlocked,
  validateBuilderAssemble,
  validateBuilderEditor,
  validateDiffReview,
  validateScenario,
  validateTerminalInput,
} from '../src/state/questLogic.ts';

function run() {
  console.log('1) Проверка структуры карты 16 уровней...');
  assert.equal(ALL_LEVELS.length, 16, `Ожидалось 16 уровней, найдено ${ALL_LEVELS.length}`);
  const available = ALL_LEVELS.filter((l) => l.status === 'available');
  const comingSoon = ALL_LEVELS.filter((l) => l.status === 'coming_soon');
  assert.equal(available.length, 4, `Ожидалось 4 доступных уровня, найдено ${available.length}`);
  assert.equal(comingSoon.length, 12, `Ожидалось 12 уровней в дорожной карте, найдено ${comingSoon.length}`);

  const seenIds = new Set();
  const checkUnique = (id, label) => {
    assert.ok(id && typeof id === 'string', `Пустой ID (${label})`);
    assert.ok(!seenIds.has(id), `Дублирующийся ID: ${id} (${label})`);
    seenIds.add(id);
  };

  console.log('2) Проверка наполнения уровней 1–4...');
  for (const level of available) {
    checkUnique(level.id, 'level');
    assert.equal(level.lectures?.length, 6, `${level.id}: ожидалось 6 лекций`);
    assert.equal(level.tasks?.length, 11, `${level.id}: ожидалось 11 задач`);
    assert.ok(level.test, `${level.id}: отсутствует итоговый тест`);
    assert.equal(level.test.questions.length, 8, `${level.id}: ожидалось 8 вопросов теста`);

    const lectureIds = new Set();
    for (const lecture of level.lectures) {
      checkUnique(lecture.id, 'lecture');
      lectureIds.add(lecture.id);
      assert.ok(lecture.blocks.length >= 4, `${lecture.id}: слишком мало блоков контента`);
    }

    const tasksByLecture = new Map();
    for (const task of level.tasks) {
      checkUnique(task.id, 'task');
      assert.ok(lectureIds.has(task.lectureId), `${task.id}: неизвестный lectureId ${task.lectureId}`);
      assert.equal(task.hints.length, 2, `${task.id}: должно быть ровно 2 подсказки`);
      assert.ok(task.hints[0].trim() && task.hints[1].trim(), `${task.id}: пустая подсказка`);
      tasksByLecture.set(task.lectureId, (tasksByLecture.get(task.lectureId) ?? 0) + 1);

      // Проверка эталонной валидации каждого типа
      if (task.kind === 'terminal') {
        assert.ok(task.steps.length >= 1, `${task.id}: нет шагов терминала`);
      } else if (task.kind === 'builder' && task.mode === 'assemble') {
        const okRes = validateBuilderAssemble(task.requiredIds, task);
        assert.equal(okRes.passed, true, `${task.id}: эталон сборки не прошёл проверку (${okRes.feedback})`);
        const wrongRes = validateBuilderAssemble([], task);
        assert.equal(wrongRes.passed, false, `${task.id}: пустая сборка не должна проходить`);
      } else if (task.kind === 'builder' && task.mode === 'editor') {
        const emptyRes = validateBuilderEditor('', task);
        assert.equal(emptyRes.passed, false, `${task.id}: пустой файл не должен проходить`);
        for (const r of task.rules) {
          for (const pat of [...(r.mustMatch ?? []), ...(r.mustNotMatch ?? [])]) {
            new RegExp(pat, 'im'); // проверяем валидность regex
          }
        }
      } else if (task.kind === 'diff-review') {
        const bugs = task.lines.filter((l) => l.isBug).map((l) => l.num);
        assert.ok(bugs.length >= 1, `${task.id}: не отмечено ни одной ошибочной строки`);
        const rightOpt = task.followUpQuestion?.options.find((o) => o.correct)?.id ?? null;
        const okRes = validateDiffReview(bugs, rightOpt, task);
        assert.equal(okRes.passed, true, `${task.id}: эталон diff-review не прошёл (${okRes.feedback})`);
        const wrongRes = validateDiffReview([], rightOpt, task);
        assert.equal(wrongRes.passed, false, `${task.id}: пустой diff-review не должен проходить`);
      } else if (task.kind === 'scenario') {
        const rightIds = task.options.filter((o) => o.correct).map((o) => o.id);
        assert.ok(rightIds.length >= 1, `${task.id}: нет верного варианта`);
        const okRes = validateScenario(rightIds, task);
        assert.equal(okRes.passed, true, `${task.id}: эталон scenario не прошёл`);
        const wrongRes = validateScenario([], task);
        assert.equal(wrongRes.passed, false, `${task.id}: пустой scenario не должен проходить`);
      }
    }

    for (const lecture of level.lectures) {
      assert.ok(
        (tasksByLecture.get(lecture.id) ?? 0) >= 1,
        `${lecture.id}: к лекции не прикреплена ни одна задача`,
      );
    }

    for (const q of level.test.questions) {
      checkUnique(q.id, 'testQuestion');
      assert.ok(
        q.options.some((o) => o.id === q.correctOptionId),
        `${q.id}: correctOptionId не найден среди вариантов`,
      );
    }
  }

  console.log('3) Проверка терминальных команд...');
  assert.equal(validateTerminalInput('$ ls', ['^ls$']), true);
  assert.equal(validateTerminalInput('  CLAUDE --VERSION  ', ['^claude\\s+--version$']), true);
  assert.equal(validateTerminalInput('rm -rf /', ['^ls$']), false);

  console.log('4) Проверка логики строгого квеста...');
  const level1 = ALL_LEVELS[0];
  const progress = createInitialProgress();

  // На старте открыт только уровень 1 и лекция 1.1
  assert.equal(isLevelUnlocked(1, progress, ALL_LEVELS), true);
  assert.equal(isLevelUnlocked(2, progress, ALL_LEVELS), false);
  assert.equal(isLectureUnlocked('level01', 0, progress, level1, ALL_LEVELS), true);
  assert.equal(isLectureUnlocked('level01', 1, progress, level1, ALL_LEVELS), false);
  assert.equal(isLevelTestUnlocked(level1, progress, ALL_LEVELS), false);

  // Прочли лекцию 1.1, но не решили задачи — 1.2 всё ещё закрыта
  progress.readLectures.push('l1-01');
  assert.equal(isLectureUnlocked('level01', 1, progress, level1, ALL_LEVELS), false);

  // Решили задачи лекции 1.1 — 1.2 открылась!
  const l1Tasks = level1.tasks.filter((t) => t.lectureId === 'l1-01');
  for (const t of l1Tasks) progress.solvedTasks.push(t.id);
  assert.equal(isLectureUnlocked('level01', 1, progress, level1, ALL_LEVELS), true);
  assert.equal(isTaskUnlocked(level1.tasks.find((t) => t.lectureId === 'l1-02'), progress, level1, ALL_LEVELS), true);
  assert.equal(isTaskUnlocked(level1.tasks.find((t) => t.lectureId === 'l1-03'), progress, level1, ALL_LEVELS), false);

  // Закрыли все лекции и задачи уровня 1 — открылся тест 1, но уровень 2 ещё закрыт
  for (const l of level1.lectures) {
    if (!progress.readLectures.includes(l.id)) progress.readLectures.push(l.id);
  }
  for (const t of level1.tasks) {
    if (!progress.solvedTasks.includes(t.id)) progress.solvedTasks.push(t.id);
  }
  assert.equal(isLevelTestUnlocked(level1, progress, ALL_LEVELS), true);
  assert.equal(isLevelUnlocked(2, progress, ALL_LEVELS), false);

  // Сдали тест на 75% (ниже 80%) — уровень 2 всё ещё закрыт
  progress.testResults.level01 = { score: 75, passed: false, attempts: 1, bestScore: 75, lastAnswers: {} };
  assert.equal(isLevelUnlocked(2, progress, ALL_LEVELS), false);

  // Сдали тест на 88% (≥ 80%) — уровень 2 открыт!
  progress.testResults.level01 = { score: 88, passed: true, attempts: 2, bestScore: 88, lastAnswers: {} };
  assert.equal(isLevelUnlocked(2, progress, ALL_LEVELS), true);
  assert.equal(isLevelUnlocked(3, progress, ALL_LEVELS), false);

  console.log('5) Проверка редакторских эталонов (editor tasks)...');
  const editorSamples = {
    't1-08': 'Мы готовим ручное тестирование игры Ловец астероидов. Пока НЕ МЕНЯЙ файлы, составь план проверок на 4 шага, задай уточняющие вопросы по требованиям и укажи критерий готовности.',
    't1-11': '# Баг: счёт не сбрасывается после рестарта\nОкружение: игра Ловец астероидов, браузер Chrome.\nШаги воспроизведения: поймал камень, нажал «Заново» (рестарт).\nОжидаемый результат: счёт сбрасывается в 0.\nФактический результат: счёт копится со старого раунда.\nПросьба: файлы не меняй, только найди причину простыми словами.',
    't2-05': '# Умный трекер\n## Подтверждено\n- Счётчик чашек кофе\n## Допущения\n- [НЕ СОГЛАСОВАНО] Лимит кофе: 3 чашки в день, хранение данных в браузере\n## Вне рамок\n- Авторизация, регистрация и оплата подписки',
    't2-07': 'Сверься с @spec.md, проверь ошибку в @error-log.txt и дополни @checklist.md. Остальные файлы не меняй.',
    't2-11': '# Настройки диагностики smart-tracker\nmode: safe\nskip_permissions: false\ndelete_old_reports: false\ntask: Только проанализируй и выведи отчёт, файлы не меняй',
    't3-11': 'В @test-cases.md дополни только раздел «Лимит кофе» граничными проверками для 0, 3 и 4 чашек. Не трогай @spec.md и остальные разделы.',
    't4-05': 'description: Проверяет черновик ТЗ spec.md на пропущенные вопросы, граничные значения и непомеченные допущения. Используй, когда просят проверить ТЗ, бриф или требования.',
    't4-11': '---\nname: bug-review\ndescription: Проверяет баг-репорты и тикеты на полноту описания. Используй, когда просят проверить баг-репорт или дефект.\n---\n\n# Проверка\n1. Есть шаги воспроизведения.\n2. Указаны ожидаемый и фактический результат.\n3. Заполнено окружение.\nФайлы без просьбы не меняй.',
  };

  for (const [taskId, sample] of Object.entries(editorSamples)) {
    const task = available.flatMap((l) => l.tasks).find((t) => t.id === taskId);
    assert.ok(task && task.kind === 'builder' && task.mode === 'editor', `Не найдена editor-задача ${taskId}`);
    const res = validateBuilderEditor(sample, task);
    assert.equal(res.passed, true, `Эталон ${taskId} не прошёл: ${res.feedback}`);
  }

  console.log('\n✓ ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО!');
  console.log(`  Уровней: ${ALL_LEVELS.length} (готово: ${available.length}, в дорожной карте: ${comingSoon.length})`);
  console.log(`  Лекций: ${available.reduce((a, l) => a + l.lectures.length, 0)}`);
  console.log(`  Задач: ${available.reduce((a, l) => a + l.tasks.length, 0)}`);
  console.log(`  Вопросов теста: ${available.reduce((a, l) => a + l.test.questions.length, 0)}`);
}

run();
