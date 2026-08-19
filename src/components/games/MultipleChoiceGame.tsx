import React from 'react';
import { MultipleChoiceQuestion } from '../../types';
import { CheckCircle2, HelpCircle } from 'lucide-react';

interface Props {
  question: MultipleChoiceQuestion;
  selectedOptionIndex: number | null;
  onSelectOption: (optionIndex: number) => void;
  isReviewMode?: boolean;
}

export const MultipleChoiceGame: React.FC<Props> = ({
  question,
  selectedOptionIndex,
  onSelectOption,
  isReviewMode = false,
}) => {
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Bento Badge Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
            Trò 1: Trắc nghiệm khách quan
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

      {/* Options List */}
      <div className="grid grid-cols-1 gap-3">
        {question.options.map((option, idx) => {
          const isSelected = selectedOptionIndex === idx;
          const isCorrect = question.correctOptionIndex === idx;

          let btnStyles = 'border-slate-100 hover:bg-blue-50 hover:border-blue-200 text-slate-700';
          let badgeStyles = 'bg-slate-100 text-slate-500 group-hover:bg-blue-600 group-hover:text-white';

          if (isSelected) {
            btnStyles = 'border-blue-600 bg-blue-600 text-white shadow-md';
            badgeStyles = 'bg-white/20 text-white';
          }

          if (isReviewMode) {
            if (isCorrect) {
              btnStyles = 'border-emerald-500 bg-emerald-600 text-white shadow-md';
              badgeStyles = 'bg-white/25 text-white';
            } else if (isSelected && !isCorrect) {
              btnStyles = 'border-rose-500 bg-rose-600 text-white shadow-md';
              badgeStyles = 'bg-white/25 text-white';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isReviewMode}
              onClick={() => onSelectOption(idx)}
              className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center gap-4 group cursor-pointer disabled:cursor-default ${btnStyles}`}
            >
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors ${badgeStyles}`}
              >
                {letters[idx] || idx + 1}
              </div>
              <div className="flex-1 font-medium text-sm sm:text-base leading-snug">
                {option}
              </div>
              {isReviewMode && isCorrect && (
                <CheckCircle2 className="w-5 h-5 text-white flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Review Explanation */}
      {isReviewMode && (
        <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-amber-800">
            <HelpCircle className="w-4 h-4" />
            <span>Lời giải & Hướng dẫn chi tiết:</span>
          </div>
          <p className="text-sm text-amber-950 leading-relaxed pl-6">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
};
