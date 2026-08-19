import React from 'react';
import { TrueFalseQuestion } from '../../types';
import { Check, X, HelpCircle, CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  question: TrueFalseQuestion;
  answers: Record<string, boolean | null>; // { 'a': true/false, 'b': true/false, ... }
  onSelectAnswer: (key: string, value: boolean) => void;
  isReviewMode?: boolean;
}

export const TrueFalseGame: React.FC<Props> = ({
  question,
  answers,
  onSelectAnswer,
  isReviewMode = false,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Bento Badge Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
            Trò 2: Trắc nghiệm Đúng / Sai
          </span>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {question.points} điểm tối đa
          </span>
        </div>
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Chủ đề: {question.topic}
        </span>
      </div>

      {/* Context / Scenario Box */}
      <div className="space-y-3 p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-sm">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Bối cảnh thực nghiệm:
        </div>
        <p className="text-sm sm:text-base font-medium leading-relaxed text-slate-100">
          {question.context}
        </p>
        {question.formula && (
          <div className="p-2.5 bg-white/10 rounded-xl border border-white/15 text-blue-200 font-mono text-sm inline-block">
            {question.formula}
          </div>
        )}
      </div>

      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
        Xác định tính <span className="text-emerald-600 font-bold">ĐÚNG</span> hoặc <span className="text-rose-600 font-bold">SAI</span> cho từng mệnh đề:
      </div>

      {/* 4 Items a, b, c, d */}
      <div className="space-y-3">
        {question.items.map((item) => {
          const userVal = answers[item.key];
          const isSelectedTrue = userVal === true;
          const isSelectedFalse = userVal === false;

          const isCorrectChoice = userVal === item.isCorrect;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all duration-200 ${
                isReviewMode
                  ? isCorrectChoice
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-rose-300 bg-rose-50'
                  : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <span className="w-7 h-7 rounded-xl bg-slate-800 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {item.key}
                  </span>
                  <div className="text-slate-800 font-medium text-sm sm:text-base leading-snug">
                    {item.statement}
                  </div>
                </div>

                {/* True / False Bento Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                  <button
                    type="button"
                    disabled={isReviewMode}
                    onClick={() => onSelectAnswer(item.key, true)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                      isSelectedTrue
                        ? 'bg-emerald-600 text-white shadow-md'
                        : 'bg-emerald-500/15 hover:bg-emerald-500 text-emerald-700 hover:text-white border border-emerald-500/40'
                    }`}
                  >
                    ĐÚNG
                  </button>

                  <button
                    type="button"
                    disabled={isReviewMode}
                    onClick={() => onSelectAnswer(item.key, false)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:cursor-default ${
                      isSelectedFalse
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-red-500/15 hover:bg-red-500 text-red-700 hover:text-white border border-red-500/40'
                    }`}
                  >
                    SAI
                  </button>
                </div>
              </div>

              {/* Review feedback per sub-item */}
              {isReviewMode && (
                <div className="mt-3 pt-3 border-t border-slate-200 text-xs flex items-start gap-2">
                  {isCorrectChoice ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="text-slate-800">
                    <span className="font-bold">Đáp án chuẩn: {item.isCorrect ? 'ĐÚNG' : 'SAI'}</span>
                    <span className="text-slate-600 ml-1.5">— {item.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Rules note */}
      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-[11px] text-slate-500 font-medium flex items-center justify-between">
        <span>💡 Chuẩn GDPT 2018: Đúng 1 ý = 0,1đ | Đúng 2 ý = 0,25đ | Đúng 3 ý = 0,5đ | Đúng 4 ý = 1,0đ</span>
      </div>
    </div>
  );
};
