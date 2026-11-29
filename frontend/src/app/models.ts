export type Role = 'TEACHER' | 'STUDENT';

export interface User { token: string; id: number; name: string; role: Role; }

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: number;
  title: string;
  difficulty: string;
  questionCount: number;
  status: 'GENERATING' | 'DRAFT' | 'PUBLISHED' | 'FAILED';
  questions: Question[];
}
export interface QuizSummary { id: number; title: string; difficulty: string; questionCount: number; }
export interface StudentQuestion { id: number; text: string; options: string[]; }
export interface StudentQuiz { id: number; title: string; questions: StudentQuestion[]; }

export interface AnswerResult {
  id: number;
  questionId: number;
  questionText: string;
  selectedIndex: number;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export interface Attempt {
  id: number;
  quizId: number;
  studentId: number;
  correctCount: number;
  total: number;
  scoreOn20: number;
  createdAt: string;
  answers: AnswerResult[];
}
export interface Bucket { label: string; count: number; }
export interface MissedQuestion { questionId: string; text: string; wrong: number; total: number; missRate: number; }
export interface QuizStats {
  quizId: string;
  attempts: number;
  students: number;
  average: number;
  best: number;
  worst: number;
  distribution: Bucket[];
  mostMissed: MissedQuestion[];
}