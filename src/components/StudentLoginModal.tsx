import React, { useState } from 'react';
import { Student } from '../types';
import { UserCheck, GraduationCap, X, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSaveStudent: (student: Student) => void;
  initialStudent: Student | null;
}

export const StudentLoginModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSaveStudent,
  initialStudent,
}) => {
  const [name, setName] = useState(initialStudent?.name || '');
  const [studentClass, setStudentClass] = useState(initialStudent?.class || '12A1');
  const [studentId, setStudentId] = useState(initialStudent?.studentId || '');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const defaultClasses = ['12A1', '12A2', '12A3', '12A4', '12A5', '12A6', '12A7', '12A8', '12B1', '12B2'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Vui lòng nhập đầy đủ Họ và tên của em.');
      return;
    }
    if (!studentClass.trim()) {
      setError('Vui lòng chọn hoặc nhập Lớp học.');
      return;
    }

    setError('');
    onSaveStudent({
      name: name.trim(),
      class: studentClass.trim(),
      studentId: studentId.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-blue-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800 uppercase tracking-tight">Thông Tin Học Sinh</h3>
              <p className="text-xs text-slate-400">Đăng nhập để ghi nhận kết quả đánh giá</p>
            </div>
          </div>
          {initialStudent && (
            <button
              onClick={onClose}
              className="p-1 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2 text-rose-800 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
              Họ và Tên <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn An"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
              Lớp <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-5 gap-1.5 mb-2">
              {defaultClasses.slice(0, 5).map((cls) => (
                <button
                  type="button"
                  key={cls}
                  onClick={() => setStudentClass(cls)}
                  className={`py-1.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    studentClass === cls
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              placeholder="Hoặc nhập lớp (ví dụ: 12A1, 12 Lý...)"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
              Mã Học Sinh / SBD <span className="text-slate-400 font-normal lowercase">(không bắt buộc)</span>
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="HS1201"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              <span>Xác nhận thông tin</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
