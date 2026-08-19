import React, { useState, useEffect, useMemo } from 'react';
import { Exam, Student, ExamSubmission, QuestionResultBreakdown, AnyQuestion } from '../types';
import { MultipleChoiceGame } from './games/MultipleChoiceGame';
import { TrueFalseGame } from './games/TrueFalseGame';
import { DragDropGame } from './games/DragDropGame';
import { FillBlankGame } from './games/FillBlankGame';
import { Clock, Send, AlertTriangle, ArrowLeft, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface Props {
  exam: Exam;
  student: Student;
  onFinishExam: (submission: ExamSubmission) => void;
  onExitExam: () => void;
}

export const ExamEngine: React.FC<Props> = ({
  exam,
  student,
  onFinishExam,
  onExitExam,
}) => {
  // Answers map
  // MCQ: questionId -> number
  // TrueFalse: questionId -> { a: boolean, b: boolean, c: boolean, d: boolean }
  // DragDrop: questionId -> { [pairId]: rightId }
  // FillBlank: questionId -> string
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [activeGameFilter, setActiveGameFilter] = useState<number | 'all'>('all');
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(exam.durationMinutes * 60);
  const [timeSpent, setTimeSpent] = useState(0);
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
      setTimeSpent((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Filtered questions based on active game tab
  const displayedQuestions = useMemo(() => {
    if (activeGameFilter === 'all') return exam.questions;
    return exam.questions.filter((q) => q.gameIndex === activeGameFilter);
  }, [exam.questions, activeGameFilter]);

  const currentQuestion = displayedQuestions[currentQuestionIndex] || exam.questions[0];

  // Helper to check if a question is answered
  const isQuestionAnswered = (q: AnyQuestion): boolean => {
    const ans = answers[q.id];
    if (ans === undefined || ans === null) return false;

    if (q.type === 'multiple_choice') {
      return typeof ans === 'number';
    }
    if (q.type === 'true_false') {
      // Must answer all 4 sub-items
      return q.items.every((it) => ans[it.key] === true || ans[it.key] === false);
    }
    if (q.type === 'drag_drop') {
      return Object.keys(ans || {}).length === q.pairs.length;
    }
    if (q.type === 'fill_blank') {
      return typeof ans === 'string' && ans.trim().length > 0;
    }
    return false;
  };

  const answeredCount = exam.questions.filter(isQuestionAnswered).length;
  const progressPercent = Math.round((answeredCount / exam.questions.length) * 100);

  // Update handlers
  const handleMCQSelect = (qId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
  };

  const handleTFSelect = (qId: string, key: string, val: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: {
        ...(prev[qId] || {}),
        [key]: val,
      },
    }));
  };

  const handleDragDropUpdate = (qId: string, matches: Record<string, string>) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: matches,
    }));
  };

  const handleFillBlankUpdate = (qId: string, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: val,
    }));
  };

  // Submit and score computation
  const handleSubmitExam = () => {
    let totalScore = 0;
    let maxTotalScore = 0;

    const gameScores = {
      game1_mcq: { earned: 0, max: 0 },
      game2_trueFalse: { earned: 0, max: 0 },
      game3_dragDrop: { earned: 0, max: 0 },
      game4_fillBlank: { earned: 0, max: 0 },
    };

    const breakdowns: QuestionResultBreakdown[] = [];

    exam.questions.forEach((q) => {
      maxTotalScore += q.points;
      const userAns = answers[q.id];

      if (q.type === 'multiple_choice') {
        gameScores.game1_mcq.max += q.points;
        const isCorrect = userAns === q.correctOptionIndex;
        const earned = isCorrect ? q.points : 0;
        gameScores.game1_mcq.earned += earned;
        totalScore += earned;

        breakdowns.push({
          questionId: q.id,
          type: 'multiple_choice',
          topic: q.topic,
          earnedPoints: earned,
          maxPoints: q.points,
          isFullyCorrect: isCorrect,
          userAnswer: userAns !== undefined ? userAns : null,
          correctAnswerText: `Phương án ${['A', 'B', 'C', 'D'][q.correctOptionIndex]}: ${q.options[q.correctOptionIndex]}`,
          explanation: q.explanation,
        });
      } else if (q.type === 'true_false') {
        gameScores.game2_trueFalse.max += q.points;
        let correctItemsCount = 0;
        const ansObj = userAns || {};

        q.items.forEach((it) => {
          if (ansObj[it.key] === it.isCorrect) {
            correctItemsCount += 1;
          }
        });

        // 2018 grading scale for 4 items:
        // 1 right = 0.1; 2 right = 0.25; 3 right = 0.5; 4 right = 1.0
        let earned = 0;
        if (correctItemsCount === 1) earned = 0.1 * (q.points / 1.0);
        else if (correctItemsCount === 2) earned = 0.25 * (q.points / 1.0);
        else if (correctItemsCount === 3) earned = 0.5 * (q.points / 1.0);
        else if (correctItemsCount === 4) earned = 1.0 * (q.points / 1.0);

        earned = Number(earned.toFixed(2));
        gameScores.game2_trueFalse.earned += earned;
        totalScore += earned;

        const isFullyCorrect = correctItemsCount === q.items.length;
        const correctSummary = q.items
          .map((it) => `${it.key}: ${it.isCorrect ? 'Đúng' : 'Sai'}`)
          .join(', ');

        breakdowns.push({
          questionId: q.id,
          type: 'true_false',
          topic: q.topic,
          earnedPoints: earned,
          maxPoints: q.points,
          isFullyCorrect,
          userAnswer: ansObj,
          correctAnswerText: correctSummary,
          explanation: q.items.map((it) => `${it.key}) ${it.explanation}`).join('\n'),
        });
      } else if (q.type === 'drag_drop') {
        gameScores.game3_dragDrop.max += q.points;
        const matches = userAns || {};
        let correctPairs = 0;

        q.pairs.forEach((p) => {
          if (matches[p.id] === p.id) {
            correctPairs += 1;
          }
        });

        const earned = Number(((correctPairs / q.pairs.length) * q.points).toFixed(2));
        gameScores.game3_dragDrop.earned += earned;
        totalScore += earned;

        breakdowns.push({
          questionId: q.id,
          type: 'drag_drop',
          topic: q.topic,
          earnedPoints: earned,
          maxPoints: q.points,
          isFullyCorrect: correctPairs === q.pairs.length,
          userAnswer: matches,
          correctAnswerText: q.pairs.map((p) => `${p.leftItem} ➔ ${p.rightItem}`).join(' | '),
          explanation: `Đã ghép đúng ${correctPairs}/${q.pairs.length} cặp khái niệm - công thức.`,
        });
      } else if (q.type === 'fill_blank') {
        gameScores.game4_fillBlank.max += q.points;
        const userText = (userAns || '').toString().trim().toLowerCase().replace(',', '.');
        const userNum = parseFloat(userText);

        let isCorrect = false;
        if (userText) {
          if (q.isNumeric && !isNaN(userNum)) {
            isCorrect = q.acceptedAnswers.some((ans) => {
              const target = parseFloat(ans.replace(',', '.'));
              if (isNaN(target)) return false;
              const tol = q.numericTolerance ?? 0.05;
              return Math.abs(userNum - target) <= tol;
            });
          } else {
            isCorrect = q.acceptedAnswers.some(
              (ans) => ans.trim().toLowerCase() === userText
            );
          }
        }

        const earned = isCorrect ? q.points : 0;
        gameScores.game4_fillBlank.earned += earned;
        totalScore += earned;

        breakdowns.push({
          questionId: q.id,
          type: 'fill_blank',
          topic: q.topic,
          earnedPoints: earned,
          maxPoints: q.points,
          isFullyCorrect: isCorrect,
          userAnswer: userAns || '(Chưa điền)',
          correctAnswerText: `${q.acceptedAnswers.join(' / ')} ${q.unit || ''}`,
          explanation: q.explanation,
        });
      }
    });

    // Scale to standard 10.0 scale if needed
    const normalizedScore = Number(((totalScore / maxTotalScore) * 10).toFixed(2));
    const percentage = Math.round((totalScore / maxTotalScore) * 100);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}

    const submission: ExamSubmission = {
      id: `sub_${Date.now()}`,
      studentName: student.name,
      studentClass: student.class,
      studentId: student.studentId,
      examId: exam.id,
      examTitle: exam.title,
      submittedAt: new Date().toISOString(),
      timeSpentSeconds: timeSpent,
      score: normalizedScore,
      maxScore: 10.0,
      percentage,
      gameScores: {
        game1_mcq: { earned: Number(gameScores.game1_mcq.earned.toFixed(2)), max: gameScores.game1_mcq.max },
        game2_trueFalse: { earned: Number(gameScores.game2_trueFalse.earned.toFixed(2)), max: gameScores.game2_trueFalse.max },
        game3_dragDrop: { earned: Number(gameScores.game3_dragDrop.earned.toFixed(2)), max: gameScores.game3_dragDrop.max },
        game4_fillBlank: { earned: Number(gameScores.game4_fillBlank.earned.toFixed(2)), max: gameScores.game4_fillBlank.max },
      },
      breakdown: breakdowns,
    };

    onFinishExam(submission);
  };

  const renderCurrentQuestion = () => {
    if (!currentQuestion) return null;

    if (currentQuestion.type === 'multiple_choice') {
      return (
        <MultipleChoiceGame
          question={currentQuestion}
          selectedOptionIndex={answers[currentQuestion.id] ?? null}
          onSelectOption={(idx) => handleMCQSelect(currentQuestion.id, idx)}
        />
      );
    }
    if (currentQuestion.type === 'true_false') {
      return (
        <TrueFalseGame
          question={currentQuestion}
          answers={answers[currentQuestion.id] || {}}
          onSelectAnswer={(key, val) => handleTFSelect(currentQuestion.id, key, val)}
        />
      );
    }
    if (currentQuestion.type === 'drag_drop') {
      return (
        <DragDropGame
          question={currentQuestion}
          userMatches={answers[currentQuestion.id] || {}}
          onUpdateMatches={(matches) => handleDragDropUpdate(currentQuestion.id, matches)}
        />
      );
    }
    if (currentQuestion.type === 'fill_blank') {
      return (
        <FillBlankGame
          question={currentQuestion}
          userAnswer={answers[currentQuestion.id] || ''}
          onUpdateAnswer={(val) => handleFillBlankUpdate(currentQuestion.id, val)}
        />
      );
    }
    return null;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top Bento Banner: Exam title, student info, timer */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onExitExam}
            className="p-2.5 rounded-2xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Thoát bài làm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                Bài kiểm tra
              </span>
              <h2 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">
                {exam.title}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Học sinh: <span className="font-bold text-slate-800">{student.name}</span> — Lớp:{' '}
              <span className="font-bold text-blue-700">{student.class}</span>
            </p>
          </div>
        </div>

        {/* Right Timer & Action */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-mono font-bold text-sm sm:text-base ${
              timeLeftSeconds < 180
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-slate-900 border-slate-900 text-white shadow-xs'
            }`}
          >
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>{formatTime(timeLeftSeconds)}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmSubmit(true)}
            className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Nộp Bài</span>
          </button>
        </div>
      </div>

      {/* Progress & Game Category Switcher */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
          <span>Tiến độ bài làm: {answeredCount}/{exam.questions.length} câu ({progressPercent}%)</span>
          <span>{exam.questions.length - answeredCount} câu chưa làm</span>
        </div>
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Game Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm font-bold">
        <button
          type="button"
          onClick={() => {
            setActiveGameFilter('all');
            setCurrentQuestionIndex(0);
          }}
          className={`px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            activeGameFilter === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Tất cả các câu ({exam.questions.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveGameFilter(1);
            setCurrentQuestionIndex(0);
          }}
          className={`px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            activeGameFilter === 1
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Trò 1: Trắc nghiệm (
          {exam.questions.filter((q) => q.gameIndex === 1).length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveGameFilter(2);
            setCurrentQuestionIndex(0);
          }}
          className={`px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            activeGameFilter === 2
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Trò 2: Đúng / Sai (
          {exam.questions.filter((q) => q.gameIndex === 2).length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveGameFilter(3);
            setCurrentQuestionIndex(0);
          }}
          className={`px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            activeGameFilter === 3
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Trò 3: Kéo thả (
          {exam.questions.filter((q) => q.gameIndex === 3).length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveGameFilter(4);
            setCurrentQuestionIndex(0);
          }}
          className={`px-4 py-2.5 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            activeGameFilter === 4
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Trò 4: Điền khuyết (
          {exam.questions.filter((q) => q.gameIndex === 4).length})
        </button>
      </div>

      {/* Question Navigator Grid */}
      <div className="bg-white p-3 rounded-3xl border border-slate-200 flex items-center gap-2 overflow-x-auto">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-2 pr-1 flex-shrink-0">
          Câu:
        </span>
        {displayedQuestions.map((q, idx) => {
          const isAnswered = isQuestionAnswered(q);
          const isCurrent = idx === currentQuestionIndex;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center transition-all flex-shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-blue-600 text-white shadow-xs'
                  : isAnswered
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Question View */}
      <div className="space-y-4">
        {renderCurrentQuestion()}

        {/* Prev / Next Buttons */}
        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={currentQuestionIndex === 0}
            onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
            className="px-5 py-2.5 rounded-2xl border border-slate-200 bg-white text-slate-700 font-bold text-sm hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          {currentQuestionIndex < displayedQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentQuestionIndex((prev) =>
                  Math.min(displayedQuestions.length - 1, prev + 1)
                )
              }
              className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <span>Câu tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirmSubmit(true)}
              className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Nộp bài thi</span>
            </button>
          )}
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-slate-900">Xác Nhận Nộp Bài?</h3>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Em đã hoàn thành <strong className="text-slate-900">{answeredCount}/{exam.questions.length}</strong> câu hỏi.
              {exam.questions.length - answeredCount > 0 && (
                <span className="block text-rose-600 font-semibold mt-1">
                  ⚠️ Còn {exam.questions.length - answeredCount} câu chưa trả lời. Em có chắc chắn muốn nộp ngay bây giờ?
                </span>
              )}
            </p>

            <div className="flex items-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowConfirmSubmit(false)}
                className="flex-1 py-2.5 rounded-2xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmSubmit(false);
                  handleSubmitExam();
                }}
                className="flex-1 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 transition-all cursor-pointer"
              >
                Đồng ý nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
