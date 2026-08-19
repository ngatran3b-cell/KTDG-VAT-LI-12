import React, { useState } from 'react';
import { Exam, ExamSubmission, AnyQuestion } from '../types';
import { MultipleChoiceGame } from './games/MultipleChoiceGame';
import { TrueFalseGame } from './games/TrueFalseGame';
import { DragDropGame } from './games/DragDropGame';
import { FillBlankGame } from './games/FillBlankGame';
import { AiPhysicsExplainer } from './AiPhysicsExplainer';
import {
  Trophy,
  RotateCcw,
  BookOpen,
  CheckCircle2,
  XCircle,
  Sparkles,
  Clock,
  Calendar,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface Props {
  exam: Exam;
  submission: ExamSubmission;
  onRetakeExam: () => void;
  onSelectOtherExam: () => void;
  onViewTeacherDashboard: () => void;
}

export const ExamResults: React.FC<Props> = ({
  exam,
  submission,
  onRetakeExam,
  onSelectOtherExam,
  onViewTeacherDashboard,
}) => {
  const [selectedAiQuestion, setSelectedAiQuestion] = useState<{
    questionText: string;
    studentAnswer: string;
    correctAnswer: string;
    questionType: string;
    topic: string;
  } | null>(null);

  const [activeReviewFilter, setActiveReviewFilter] = useState<number | 'all'>('all');

  const getRankBadge = (score: number) => {
    if (score >= 9.0) return { label: 'Xuất sắc ⭐', bg: 'bg-amber-100 text-amber-900 border-amber-300' };
    if (score >= 8.0) return { label: 'Giỏi', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
    if (score >= 6.5) return { label: 'Khá', bg: 'bg-blue-100 text-blue-900 border-blue-300' };
    if (score >= 5.0) return { label: 'Đạt', bg: 'bg-slate-100 text-slate-900 border-slate-300' };
    return { label: 'Cần cố gắng', bg: 'bg-rose-100 text-rose-900 border-rose-300' };
  };

  const rank = getRankBadge(submission.score);

  const filteredQuestions = exam.questions.filter((q) => {
    if (activeReviewFilter === 'all') return true;
    return q.gameIndex === activeReviewFilter;
  });

  const handleOpenAiExplainer = (q: AnyQuestion) => {
    const itemBreakdown = submission.breakdown.find((b) => b.questionId === q.id);

    let qText = '';
    let userAns = '';
    let correctAns = '';

    if (q.type === 'multiple_choice') {
      qText = q.question;
      const idx = itemBreakdown?.userAnswer;
      userAns = idx !== null && idx !== undefined ? `Phương án ${['A', 'B', 'C', 'D'][idx]}: ${q.options[idx]}` : 'Chưa chọn';
      correctAns = `Phương án ${['A', 'B', 'C', 'D'][q.correctOptionIndex]}: ${q.options[q.correctOptionIndex]}`;
    } else if (q.type === 'true_false') {
      qText = `${q.context} — Các mệnh đề: ${q.items.map((it) => `${it.key}) ${it.statement}`).join('; ')}`;
      userAns = JSON.stringify(itemBreakdown?.userAnswer || {});
      correctAns = q.items.map((it) => `${it.key}: ${it.isCorrect ? 'Đúng' : 'Sai'}`).join(', ');
    } else if (q.type === 'drag_drop') {
      qText = q.instruction;
      userAns = JSON.stringify(itemBreakdown?.userAnswer || {});
      correctAns = q.pairs.map((p) => `${p.leftItem} -> ${p.rightItem}`).join(' | ');
    } else if (q.type === 'fill_blank') {
      qText = q.question;
      userAns = String(itemBreakdown?.userAnswer || '');
      correctAns = `${q.acceptedAnswers.join(' hoặc ')} ${q.unit || ''}`;
    }

    setSelectedAiQuestion({
      questionText: qText,
      studentAnswer: userAns,
      correctAnswer: correctAns,
      questionType: q.type,
      topic: q.topic,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-in fade-in duration-300">
      {/* Score Card Header - Bento Slate Dark Block */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 text-[10px] font-bold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Kết Quả Đánh Giá Thường Xuyên</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{exam.title}</h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Học sinh: <strong className="text-white">{submission.studentName}</strong> • Lớp:{' '}
              <strong className="text-blue-300">{submission.studentClass}</strong> • Thời gian:{' '}
              <span className="text-white font-mono">{Math.floor(submission.timeSpentSeconds / 60)} phút {submission.timeSpentSeconds % 60} giây</span>
            </p>
          </div>

          {/* Big Score Badge */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-white/10 self-start md:self-auto">
            <div className="text-center">
              <div className="text-4xl sm:text-5xl font-black tracking-tighter text-amber-400">
                {submission.score.toFixed(1)}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">Thang điểm 10</div>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <span className={`px-3 py-1 rounded-xl text-xs font-bold border ${rank.bg}`}>
                {rank.label}
              </span>
              <div className="text-xs text-slate-300 mt-1 font-medium">{submission.percentage}% chính xác</div>
            </div>
          </div>
        </div>

        {/* 4 Games Performance Bars Bento style */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
            <span className="text-[11px] text-slate-400 block font-semibold uppercase">Trò 1: Trắc nghiệm</span>
            <span className="text-base font-bold text-blue-300">
              {submission.gameScores.game1_mcq.earned} / {submission.gameScores.game1_mcq.max} đ
            </span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
            <span className="text-[11px] text-slate-400 block font-semibold uppercase">Trò 2: Đúng / Sai</span>
            <span className="text-base font-bold text-emerald-300">
              {submission.gameScores.game2_trueFalse.earned} / {submission.gameScores.game2_trueFalse.max} đ
            </span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
            <span className="text-[11px] text-slate-400 block font-semibold uppercase">Trò 3: Kéo thả</span>
            <span className="text-base font-bold text-indigo-300">
              {submission.gameScores.game3_dragDrop.earned} / {submission.gameScores.game3_dragDrop.max} đ
            </span>
          </div>

          <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
            <span className="text-[11px] text-slate-400 block font-semibold uppercase">Trò 4: Điền khuyết</span>
            <span className="text-base font-bold text-amber-300">
              {submission.gameScores.game4_fillBlank.earned} / {submission.gameScores.game4_fillBlank.max} đ
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetakeExam}
            className="px-5 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-600" />
            <span>Làm lại bài này</span>
          </button>
          <button
            type="button"
            onClick={onSelectOtherExam}
            className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Chọn đề thi khác</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onViewTeacherDashboard}
          className="px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          <span>Xem bảng điểm lớp học</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Review Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
          <div>
            <h2 className="text-base font-bold text-slate-900">Chi Tiết Bài Làm & Lời Giải Chuẩn</h2>
            <p className="text-xs text-slate-500">Xem lại đáp án đã chọn, đáp án đúng và hướng dẫn giải chi tiết</p>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold overflow-x-auto">
            <button
              onClick={() => setActiveReviewFilter('all')}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer ${
                activeReviewFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tất cả ({exam.questions.length})
            </button>
            <button
              onClick={() => setActiveReviewFilter(1)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer ${
                activeReviewFilter === 1 ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trò 1: Trắc nghiệm
            </button>
            <button
              onClick={() => setActiveReviewFilter(2)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer ${
                activeReviewFilter === 2 ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trò 2: Đúng/Sai
            </button>
            <button
              onClick={() => setActiveReviewFilter(3)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer ${
                activeReviewFilter === 3 ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trò 3: Kéo thả
            </button>
            <button
              onClick={() => setActiveReviewFilter(4)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap cursor-pointer ${
                activeReviewFilter === 4 ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trò 4: Điền khuyết
            </button>
          </div>
        </div>

        {/* Questions list with review state */}
        <div className="space-y-6">
          {filteredQuestions.map((q, idx) => {
            const breakdownItem = submission.breakdown.find((b) => b.questionId === q.id);

            return (
              <div key={q.id} className="relative group">
                {/* AI Explain trigger button */}
                <div className="absolute top-5 right-5 z-10">
                  <button
                    type="button"
                    onClick={() => handleOpenAiExplainer(q)}
                    className="px-3.5 py-1.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                    title="Hỏi AI phân tích bài tập này"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Hỏi Thầy Cô AI</span>
                  </button>
                </div>

                {/* Render game in review mode */}
                {q.type === 'multiple_choice' && (
                  <MultipleChoiceGame
                    question={q}
                    selectedOptionIndex={breakdownItem?.userAnswer ?? null}
                    onSelectOption={() => {}}
                    isReviewMode={true}
                  />
                )}
                {q.type === 'true_false' && (
                  <TrueFalseGame
                    question={q}
                    answers={breakdownItem?.userAnswer || {}}
                    onSelectAnswer={() => {}}
                    isReviewMode={true}
                  />
                )}
                {q.type === 'drag_drop' && (
                  <DragDropGame
                    question={q}
                    userMatches={breakdownItem?.userAnswer || {}}
                    onUpdateMatches={() => {}}
                    isReviewMode={true}
                  />
                )}
                {q.type === 'fill_blank' && (
                  <FillBlankGame
                    question={q}
                    userAnswer={breakdownItem?.userAnswer || ''}
                    onUpdateAnswer={() => {}}
                    isReviewMode={true}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Physics Explainer Modal */}
      <AiPhysicsExplainer
        isOpen={Boolean(selectedAiQuestion)}
        onClose={() => setSelectedAiQuestion(null)}
        questionContext={selectedAiQuestion}
      />
    </div>
  );
};
