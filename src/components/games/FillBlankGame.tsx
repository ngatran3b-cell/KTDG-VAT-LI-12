import React from 'react';
import { FillBlankQuestion } from '../../types';
import { HelpCircle, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  question: FillBlankQuestion;
  userAnswer: string;
  onUpdateAnswer: (value: string) => void;
  isReviewMode?: boolean;
}

export const FillBlankGame: React.FC<Props> = ({
  question,
  userAnswer,
  onUpdateAnswer,
  isReviewMode = false,
}) => {
  const cleanInput = (val: string) => val.trim().toLowerCase().replace(',', '.');
  const userNum = parseFloat(cleanInput(userAnswer));

  let isCorrect = false;
  if (userAnswer) {
    if (question.isNumeric && !isNaN(userNum)) {
      isCorrect = question.acceptedAnswers.some((ans) => {
        const targetNum = parseFloat(cleanInput(ans));
        if (isNaN(targetNum)) return false;
        const tolerance = question.numericTolerance ?? 0.05;
        return Math.abs(userNum - targetNum) <= tolerance;
      });
    } else {
      isCorrect = question.acceptedAnswers.some(
        (ans) => cleanInput(ans) === cleanInput(userAnswer)
      );
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Bento Badge Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
            Trò 4: Điền Khuyết / Trả Lời Ngắn
          </span>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {question.points} điểm
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Chủ đề: {question.topic}
        </span>
      </div>

      {/* Question Content */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-800 leading-relaxed">
          {question.question}
        </h3>
        {question.formula && (
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-slate-800 font-mono text-sm inline-block">
            {question.formula}
          </div>
        )}
      </div>

      {/* Bento Input Card Section */}
      <div className="p-5 rounded-3xl bg-[#fef3c7]/60 border border-amber-300/80 space-y-3">
        <label className="text-xs uppercase font-bold text-amber-900 ml-1 block">
          {question.blankPrompt || 'Nhập kết quả tính toán hoặc câu trả lời:'}
        </label>

        <div className="flex items-center gap-2 max-w-md">
          {question.prefix && (
            <span className="text-base font-bold text-amber-950 select-none">
              {question.prefix}
            </span>
          )}

          <div className="relative flex-1">
            <input
              type="text"
              disabled={isReviewMode}
              value={userAnswer || ''}
              onChange={(e) => onUpdateAnswer(e.target.value)}
              placeholder="Nhập đáp án..."
              className={`w-full px-4 py-2.5 text-sm sm:text-base font-bold rounded-xl border transition-all focus:outline-none ${
                isReviewMode
                  ? isCorrect
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400/20'
                    : 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-400/20'
                  : 'border-amber-300 bg-white text-slate-800 focus:ring-2 focus:ring-amber-500 shadow-2xs'
              }`}
            />
          </div>

          {question.unit && (
            <span className="px-3 py-2.5 rounded-xl bg-amber-200/70 text-amber-950 font-bold text-xs sm:text-sm select-none border border-amber-300">
              {question.unit}
            </span>
          )}
        </div>

        {question.isNumeric && !isReviewMode && (
          <p className="text-[11px] text-amber-800/80">
            ℹ️ Em có thể dùng dấu chấm (.) hoặc dấu phẩy (,) khi nhập số thập phân.
          </p>
        )}
      </div>

      {/* Review Explanation */}
      {isReviewMode && (
        <div className="space-y-3">
          <div
            className={`p-4 rounded-2xl border flex items-start gap-3 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="space-y-1 text-sm">
              <div className="font-bold">
                {isCorrect ? 'Đáp án của em chính xác!' : 'Đáp án chưa chính xác.'}
              </div>
              <div className="text-slate-700">
                Đáp án chuẩn:{' '}
                <span className="font-bold text-slate-900">
                  {question.acceptedAnswers.join(' hoặc ')} {question.unit || ''}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-800">
              <HelpCircle className="w-4 h-4" />
              <span>Lời giải & Hướng dẫn chi tiết:</span>
            </div>
            <p className="text-sm text-amber-950 leading-relaxed pl-6">
              {question.explanation}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
