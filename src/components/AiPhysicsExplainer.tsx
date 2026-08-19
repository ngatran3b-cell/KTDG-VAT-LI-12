import React, { useState } from 'react';
import { Sparkles, Bot, X, Send, BookOpen, Lightbulb, Loader2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  questionContext?: {
    questionText: string;
    studentAnswer: string;
    correctAnswer: string;
    questionType: string;
    topic: string;
  } | null;
}

export const AiPhysicsExplainer: React.FC<Props> = ({
  isOpen,
  onClose,
  questionContext,
}) => {
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [customQuery, setCustomQuery] = useState('');
  const [history, setHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([]);

  React.useEffect(() => {
    if (isOpen && questionContext) {
      handleAutoExplain();
    }
  }, [isOpen, questionContext]);

  const handleAutoExplain = async () => {
    if (!questionContext) return;
    setLoading(true);
    setExplanation(null);
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: questionContext.questionText,
          studentAnswer: questionContext.studentAnswer,
          correctAnswer: questionContext.correctAnswer,
          questionType: questionContext.questionType,
          topic: questionContext.topic,
        }),
      });
      const data = await res.json();
      if (data.success && data.explanation) {
        setExplanation(data.explanation);
        setHistory([
          {
            sender: 'ai',
            text: data.explanation,
          },
        ]);
      }
    } catch (e: any) {
      setExplanation(
        'Không thể kết nối đến máy chủ AI. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendCustomMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;

    const query = customQuery.trim();
    setCustomQuery('');
    setHistory((prev) => [...prev, { sender: 'user', text: query }]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: questionContext ? `${questionContext.questionText} - Câu hỏi phụ: ${query}` : query,
          studentAnswer: query,
          correctAnswer: questionContext?.correctAnswer || 'Giải đáp thắc mắc',
          questionType: 'Hỏi đáp nâng cao',
          topic: questionContext?.topic || 'Vật Lí 12',
        }),
      });
      const data = await res.json();
      if (data.success && data.explanation) {
        setHistory((prev) => [...prev, { sender: 'ai', text: data.explanation }]);
      }
    } catch {
      setHistory((prev) => [
        ...prev,
        { sender: 'ai', text: 'Có lỗi xảy ra khi xử lý phản hồi từ AI.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-2xl w-full h-[85vh] max-h-[680px] p-6 shadow-2xl border border-slate-200 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Thầy Cô AI Vật Lí 12</h3>
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 uppercase tracking-wider">
                  Gemini Flash
                </span>
              </div>
              <p className="text-xs text-slate-500">Phân tích bản chất vật lí & hướng dẫn giải bài</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
          {questionContext && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
              <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Câu hỏi đang xem:</span>
              <p className="text-slate-800 font-semibold line-clamp-2 leading-relaxed">{questionContext.questionText}</p>
            </div>
          )}

          {loading && history.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 space-y-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <p className="text-xs font-medium">Thầy Cô AI đang phân tích và soạn lời giải chi tiết...</p>
            </div>
          )}

          {history.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed max-w-[85%] ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-xs'
                    : 'bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-xs whitespace-pre-line'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && history.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-400 pl-9">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang suy nghĩ...</span>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSendCustomMessage} className="pt-3 border-t border-slate-100 flex-shrink-0 flex items-center gap-2">
          <input
            type="text"
            value={customQuery}
            onChange={(e) => setCustomQuery(e.target.value)}
            placeholder="Hỏi thêm về công thức, bản chất hiện tượng hoặc cách tính..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-200 text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading || !customQuery.trim()}
            className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
