export type SlideLayout =
  | 'title'
  | 'bullets'
  | 'two-column'
  | 'stat-grid'
  | 'timeline'
  | 'quote'
  | 'quiz';

export type ThemeId =
  | 'editorial-ivory'
  | 'midnight-studio'
  | 'botanical-science'
  | 'swiss-poster'
  | 'solar-humanities';

export type AnimationStyle = 'fade' | 'slide-up' | 'scale-pop' | 'swipe' | 'curtain';

export type AnimationSpeed = 'crisp' | 'smooth' | 'cinematic';

export type ShapePreset = 'orbits' | 'waves' | 'blocks' | 'prism' | 'dots' | 'none';

export type SubjectCategory =
  | 'Science'
  | 'History'
  | 'Literature'
  | 'STEM'
  | 'Economics'
  | 'General';

export interface ColumnData {
  heading: string;
  items: string[];
}

export interface StatItem {
  value: string;
  label: string;
  note: string;
}

export interface TimelineItem {
  period: string;
  heading: string;
  detail: string;
}

export interface QuoteData {
  text: string;
  author: string;
  context?: string;
}

export interface QuizData {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Slide {
  id: string;
  layout: SlideLayout;
  kicker: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  leftColumn?: ColumnData;
  rightColumn?: ColumnData;
  stats?: StatItem[];
  timeline?: TimelineItem[];
  quote?: QuoteData;
  quiz?: QuizData;
  speakerNotes: string;
  presenter?: string;
  imageUrl?: string;
  imageCaption?: string;
  imageQuery?: string;
  showShapes?: boolean;
  animation?: AnimationStyle;
  shapePreset?: ShapePreset;
  animationReason?: string;
}

export interface StudySection {
  heading: string;
  body: string;
  keyPoints: string[];
}

export interface VocabularyItem {
  term: string;
  definition: string;
  example: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface PracticeQuestion {
  question: string;
  answer: string;
}

export interface StudyPack {
  title: string;
  summary: string;
  learningObjectives: string[];
  sections: StudySection[];
  vocabulary: VocabularyItem[];
  flashcards: FlashcardItem[];
  practiceQuestions: PracticeQuestion[];
  studyTips: string[];
  generatedAt: string;
}

export interface Deck {
  id: string;
  title: string;
  subtitle: string;
  subject: SubjectCategory;
  gradeLevel: string;
  theme: ThemeId;
  animation: AnimationStyle;
  animationSpeed: AnimationSpeed;
  shapePreset?: ShapePreset;
  coverImage?: string;
  slides: Slide[];
  studyPack?: StudyPack;
  updatedAt: string;
  isTemplate?: boolean;
}

export type AppView = 'home' | 'studio' | 'projects' | 'study-pack';
