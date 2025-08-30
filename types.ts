export interface Question {
  id: number;
  area: 'A' | 'B' | 'C';
  jurisdiction: 'Colorado' | 'Federal';
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  topic: string;
  stem: string;
  options: string[];
  answer: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
  citation: string;
}

export type ViewName = 'dashboard' | 'quiz' | 'review' | 'stats';

export type QuizMode = 'practice' | 'exam' | 'timed';

export interface FilterState {
  competency: 'All' | 'A' | 'B' | 'C';
  jurisdiction: 'All' | 'Colorado' | 'Federal';
  difficulty: 'All' | 'Easy' | 'Moderate' | 'Hard';
  search: string;
}

export interface QuestionStats {
    correct: number;
    incorrect: number;
}

export interface AllQuestionStats {
    [questionId: string]: QuestionStats;
}
