import React, { useState, useEffect } from 'react';
import { DragDropQuestion } from '../../types';
import { GripVertical, ArrowRightLeft, HelpCircle, CheckCircle2, RotateCcw } from 'lucide-react';

interface Props {
  question: DragDropQuestion;
  userMatches: Record<string, string>; // { [pairId]: selectedRightItemId }
  onUpdateMatches: (matches: Record<string, string>) => void;
  isReviewMode?: boolean;
}

export const DragDropGame: React.FC<Props> = ({
  question,
  userMatches,
  onUpdateMatches,
  isReviewMode = false,
}) => {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [selectedLeftKey, setSelectedLeftKey] = useState<string | null>(null);

  // Pool of right side options
  const rightOptions = question.pairs.map((p) => ({
    id: p.id,
    text: p.rightItem,
  }));

  const isRightItemPlaced = (rightId: string) => {
    return Object.values(userMatches).includes(rightId);
  };

  const handleDragStart = (e: React.DragEvent, rightId: string) => {
    if (isReviewMode) return;
    setDraggedItemId(rightId);
    e.dataTransfer.setData('text/plain', rightId);
  };

  const handleDrop = (e: React.DragEvent, leftPairId: string) => {
    if (isReviewMode) return;
    e.preventDefault();
    const rightId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!rightId) return;

    const newMatches = { ...userMatches };
    Object.keys(newMatches).forEach((k) => {
      if (newMatches[k] === rightId) {
        delete newMatches[k];
      }
    });

    newMatches[leftPairId] = rightId;
    onUpdateMatches(newMatches);
    setDraggedItemId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleRightItemClick = (rightId: string) => {
    if (isReviewMode) return;
    if (selectedLeftKey) {
      const newMatches = { ...userMatches };
      Object.keys(newMatches).forEach((k) => {
        if (newMatches[k] === rightId) delete newMatches[k];
      });
      newMatches[selectedLeftKey] = rightId;
      onUpdateMatches(newMatches);
      setSelectedLeftKey(null);
    }
  };

  const handleSlotClick = (leftPairId: string) => {
    if (isReviewMode) return;
    if (selectedLeftKey === leftPairId) {
      setSelectedLeftKey(null);
    } else {
      setSelectedLeftKey(leftPairId);
    }
  };

  const handleRemoveMatch = (leftPairId: string) => {
    if (isReviewMode) return;
    const newMatches = { ...userMatches };
    delete newMatches[leftPairId];
    onUpdateMatches(newMatches);
  };

  const handleReset = () => {
    if (isReviewMode) return;
    onUpdateMatches({});
    setSelectedLeftKey(null);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      {/* Bento Badge Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
            Trò 3: Kéo Thả & Ghép Nối
          </span>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md">
            {question.points} điểm
          </span>
        </div>
        {!isReviewMode && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-bold text-slate-400 hover:text-rose-600 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại</span>
          </button>
        )}
      </div>

      {/* Instruction */}
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-slate-800 leading-snug">
          {question.instruction}
        </h3>
        <p className="text-xs text-slate-400">
          💡 <span className="font-medium text-slate-600">Cách làm:</span> Kéo các thẻ vào ô tương ứng hoặc chạm vào thẻ bên trái rồi chạm vào thẻ nội dung.
        </p>
      </div>

      {/* Matching Grid: Left Targets with Drop Zones */}
      <div className="space-y-3">
        {question.pairs.map((pair, index) => {
          const matchedRightId = userMatches[pair.id];
          const matchedItem = question.pairs.find((p) => p.id === matchedRightId);
          const isSelected = selectedLeftKey === pair.id;
          const isCorrect = isReviewMode && matchedRightId === pair.id;
          const isWrong = isReviewMode && matchedRightId !== pair.id;

          return (
            <div
              key={pair.id}
              className={`p-3.5 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Left Concept Item */}
                <div
                  onClick={() => handleSlotClick(pair.id)}
                  className="flex items-center gap-3 flex-1 cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </span>
                  <span className="font-semibold text-slate-800 text-sm md:text-base">
                    {pair.leftItem}
                  </span>
                </div>

                <div className="hidden md:flex items-center text-slate-400">
                  <ArrowRightLeft className="w-4 h-4" />
                </div>

                {/* Drop Slot Target */}
                <div
                  onDrop={(e) => handleDrop(e, pair.id)}
                  onDragOver={handleDragOver}
                  onClick={() => handleSlotClick(pair.id)}
                  className={`min-h-[50px] md:w-1/2 p-2.5 rounded-xl border-2 border-dashed flex items-center justify-between transition-all cursor-pointer ${
                    matchedItem
                      ? isReviewMode
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 border-solid'
                          : 'border-rose-500 bg-rose-50 text-rose-950 border-solid'
                        : 'border-blue-500 bg-blue-50 text-blue-900 border-solid shadow-xs'
                      : isSelected
                      ? 'border-blue-500 bg-blue-100/60 text-blue-700'
                      : 'border-slate-300 bg-white hover:border-blue-400 text-slate-400'
                  }`}
                >
                  {matchedItem ? (
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm font-medium leading-snug">
                        {matchedItem.rightItem}
                      </span>
                      {!isReviewMode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveMatch(pair.id);
                          }}
                          className="ml-2 p-1 text-slate-400 hover:text-rose-500 rounded-md hover:bg-white/80 cursor-pointer"
                          title="Gỡ thẻ"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs font-medium italic text-slate-400 text-center w-full">
                      {isSelected ? '👉 Chọn 1 thẻ bên dưới để ghép' : 'Thả hoặc chạm vào đây...'}
                    </span>
                  )}
                </div>
              </div>

              {/* Review Correct Hint */}
              {isReviewMode && isWrong && (
                <div className="mt-2 text-xs text-emerald-700 bg-emerald-50 p-2 rounded-xl border border-emerald-200 flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>
                    <strong>Đáp án đúng:</strong> {pair.rightItem}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Draggable Options Pool */}
      {!isReviewMode && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Danh sách thẻ ghép nối:</span>
            <span className="text-slate-400 font-normal lowercase">(kéo hoặc chạm)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {rightOptions.map((opt) => {
              const placed = isRightItemPlaced(opt.id);

              return (
                <div
                  key={opt.id}
                  draggable={!placed}
                  onDragStart={(e) => handleDragStart(e, opt.id)}
                  onClick={() => handleRightItemClick(opt.id)}
                  className={`p-3 rounded-2xl border flex items-center gap-2.5 transition-all select-none ${
                    placed
                      ? 'opacity-30 bg-slate-100 border-slate-200 cursor-not-allowed text-slate-400'
                      : 'bg-white border-slate-200 text-slate-800 shadow-xs hover:border-blue-500 hover:bg-blue-50 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <GripVertical className={`w-4 h-4 flex-shrink-0 ${placed ? 'text-slate-300' : 'text-blue-500'}`} />
                  <span className="text-xs sm:text-sm font-semibold leading-snug">{opt.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
