export type CharacterId = 'sasha' | 'igor' | 'kira' | 'narrator';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface DiagramNode {
  label: string;
  detail?: string;
  badge?: string;
}

export type CarouselVisual =
  | 'claude-app-layout'
  | 'terminal-first-run'
  | 'trust-dialog'
  | 'slash-menu'
  | 'rewind-timeline'
  | 'skill-tree'
  | 'chat-vs-agent'
  | 'diff-panel'
  | 'permission-prompt';

export interface CarouselSlide {
  title: string;
  caption: string;
  visual: CarouselVisual;
  lines?: string[];
  highlight?: string;
}

export type LectureBlock =
  | { type: 'heading'; number: number; text: string }
  | { type: 'dialogue'; speaker: CharacterId; text: string; emotion?: string }
  | { type: 'paragraph'; text: string }
  | {
      type: 'callout';
      variant: 'tip' | 'warning' | 'analogy' | 'key-idea' | 'danger';
      title: string;
      text: string;
    }
  | {
      type: 'diagram';
      variant: 'flow-ok' | 'flow-error' | 'compare' | 'layers';
      title: string;
      subtitle?: string;
      nodes?: DiagramNode[];
      left?: { title: string; items: string[] };
      right?: { title: string; items: string[] };
    }
  | {
      type: 'carousel';
      title: string;
      slides: CarouselSlide[];
    }
  | {
      type: 'code';
      title: string;
      language: string;
      code: string;
      caption?: string;
    }
  | {
      type: 'list';
      title?: string;
      ordered?: boolean;
      items: string[];
    };

export interface Lecture {
  id: string;
  levelId: string;
  order: number;
  title: string;
  subtitle: string;
  durationMin: number;
  blocks: LectureBlock[];
}

export interface TaskBase {
  id: string;
  levelId: string;
  lectureId: string;
  title: string;
  difficulty: Difficulty;
  xp: number;
  brief: string;
  hints: [string, string];
  successSummary: string;
}

export interface TerminalStep {
  promptLabel: string;
  hintInput?: string;
  acceptedPatterns: string[];
  exactChoices?: { label: string; value: string }[];
  responseLines: string[];
  wrongFeedback: string;
}

export interface TerminalTask extends TaskBase {
  kind: 'terminal';
  cwd: string;
  initialOutput: string[];
  steps: TerminalStep[];
}

export interface BuilderAssembleOption {
  id: string;
  text: string;
  tag?: string;
}

export interface BuilderEditorRule {
  id: string;
  label: string;
  mustMatch?: string[];
  mustNotMatch?: string[];
  minLength?: number;
}

export type BuilderTask =
  | (TaskBase & {
      kind: 'builder';
      mode: 'assemble';
      promptTitle: string;
      options: BuilderAssembleOption[];
      requiredIds: string[];
      ordered?: boolean;
      distractorFeedback: Record<string, string>;
    })
  | (TaskBase & {
      kind: 'builder';
      mode: 'editor';
      fileName: string;
      starterCode: string;
      rules: BuilderEditorRule[];
    });

export interface DiffLine {
  num: number;
  type: 'add' | 'remove' | 'context';
  text: string;
  isBug?: boolean;
  explanation?: string;
}

export interface FollowUpOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface DiffReviewTask extends TaskBase {
  kind: 'diff-review';
  fileName: string;
  contextPrompt: string;
  lines: DiffLine[];
  followUpQuestion?: {
    question: string;
    options: FollowUpOption[];
  };
}

export interface ScenarioTask extends TaskBase {
  kind: 'scenario';
  contextBox?: {
    title: string;
    content: string[];
  };
  question: string;
  multiSelect?: boolean;
  options: FollowUpOption[];
}

export type Task = TerminalTask | BuilderTask | DiffReviewTask | ScenarioTask;

export interface TestQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface LevelTest {
  levelId: string;
  passThreshold: number;
  xp: number;
  title: string;
  description: string;
  questions: TestQuestion[];
}

export interface LevelRoadmapItem {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  summary: string;
  icon: string;
  status: 'available' | 'coming_soon';
  stageLabel?: string;
  plannedTopics: string[];
  projectName?: string;
}

export interface LevelData extends LevelRoadmapItem {
  lectures?: Lecture[];
  tasks?: Task[];
  test?: LevelTest;
}

export interface TestResult {
  score: number;
  passed: boolean;
  attempts: number;
  bestScore: number;
  lastAnswers: Record<string, string>;
}

export interface CourseProgress {
  version: number;
  readLectures: string[];
  solvedTasks: string[];
  testResults: Record<string, TestResult>;
  xp: number;
  updatedAt: string;
}

export type Route =
  | { view: 'map' }
  | { view: 'level'; levelNumber: number }
  | { view: 'lecture'; levelNumber: number; lectureId: string }
  | { view: 'task'; levelNumber: number; taskId: string }
  | { view: 'test'; levelNumber: number };
