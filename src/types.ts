export type QuestionType = 'multiple_choice' | 'true_false' | 'drag_drop' | 'fill_blank';

export interface Student {
  name: string;
  class: string;
  studentId?: string;
}

export interface MultipleChoiceQuestion {
  id: string;
  type: 'multiple_choice';
  gameIndex: 1;
  topic: string;
  question: string;
  formula?: string;
  image?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  points: number;
}

export interface TrueFalseSubItem {
  id: string;
  key: 'a' | 'b' | 'c' | 'd';
  statement: string;
  isCorrect: boolean; // true = Đúng, false = Sai
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  type: 'true_false';
  gameIndex: 2;
  topic: string;
  context: string;
  formula?: string;
  items: TrueFalseSubItem[];
  points: number; // Thường là 1.0 điểm cho 4 ý (quy tắc 0.1 - 0.25 - 0.5 - 1.0)
}

export interface DragDropPair {
  id: string;
  leftItem: string;      // Khái niệm / Tên hiện tượng / Đại lượng
  rightItem: string;     // Công thức / Đơn vị / Định nghĩa / Ý nghĩa
  leftCategory?: string;
  rightCategory?: string;
}

export interface DragDropQuestion {
  id: string;
  type: 'drag_drop';
  gameIndex: 3;
  topic: string;
  instruction: string;
  description?: string;
  pairs: DragDropPair[];
  points: number;
}

export interface FillBlankQuestion {
  id: string;
  type: 'fill_blank';
  gameIndex: 4;
  topic: string;
  question: string;
  formula?: string;
  blankPrompt: string;
  prefix?: string;
  suffix?: string;
  acceptedAnswers: string[];
  unit?: string;
  isNumeric?: boolean;
  numericTolerance?: number; // Ví dụ: ±0.05 hoặc ±1%
  explanation: string;
  points: number;
}

export type AnyQuestion =
  | MultipleChoiceQuestion
  | TrueFalseQuestion
  | DragDropQuestion
  | FillBlankQuestion;

export interface Exam {
  id: string;
  title: string;
  grade: '12';
  subject: 'Vật Lí';
  topic: string;
  description: string;
  durationMinutes: number;
  questions: AnyQuestion[];
}

export interface QuestionResultBreakdown {
  questionId: string;
  type: QuestionType;
  topic: string;
  earnedPoints: number;
  maxPoints: number;
  isFullyCorrect: boolean;
  userAnswer: any;
  correctAnswerText: string;
  explanation: string;
}

export interface ExamSubmission {
  id: string;
  studentName: string;
  studentClass: string;
  studentId?: string;
  examId: string;
  examTitle: string;
  submittedAt: string;
  timeSpentSeconds: number;
  score: number;
  maxScore: number;
  percentage: number;
  gameScores: {
    game1_mcq: { earned: number; max: number };
    game2_trueFalse: { earned: number; max: number };
    game3_dragDrop: { earned: number; max: number };
    game4_fillBlank: { earned: number; max: number };
  };
  breakdown: QuestionResultBreakdown[];
}

export interface ClassStats {
  className: string;
  studentCount: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number; // percentage >= 5.0
  excellentRate: number; // percentage >= 8.0
}
