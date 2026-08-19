import React from 'react';
import { Student } from '../types';
import { User, GraduationCap, LayoutDashboard, Radio } from 'lucide-react';

interface Props {
  currentMode: 'student' | 'teacher';
  onChangeMode: (mode: 'student' | 'teacher') => void;
  currentStudent: Student | null;
  onOpenStudentModal: () => void;
}

export const Navbar: React.FC<Props> = ({
  currentMode,
  onChangeMode,
  currentStudent,
  onOpenStudentModal,
}) => {
  return (
    <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Brand with Bento Ω icon */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-sm shadow-blue-500/20 select-none">
            &Omega;
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight leading-none">
                VẬT LÍ 12
              </h1>
              <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                GDPT 2018
              </span>
            </div>
            <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mt-1">
              Hệ thống Kiểm tra & Đánh giá Thường xuyên
            </p>
          </div>
        </div>

        {/* Center / Right status & controls */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 justify-between md:justify-end">
          {/* Server Connection Status Badge */}
          <div className="text-right hidden sm:block pr-2 border-r border-slate-100">
            <p className="text-[10px] uppercase font-bold text-slate-400">Trạng thái hệ thống</p>
            <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5 justify-end">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span>Đang kết nối máy chủ</span>
            </p>
          </div>

          {/* Mode Switch Tabs */}
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center border border-slate-200/80">
            <button
              type="button"
              onClick={() => onChangeMode('student')}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                currentMode === 'student'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Học Sinh</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('teacher')}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                currentMode === 'teacher'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Giáo Viên</span>
            </button>
          </div>

          {/* Student Profile Pill */}
          {currentMode === 'student' && (
            <button
              type="button"
              onClick={onOpenStudentModal}
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-2xs"
            >
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="text-left hidden xs:block">
                <span className="font-bold text-slate-800 block truncate max-w-[120px]">
                  {currentStudent ? currentStudent.name : 'Điền thông tin'}
                </span>
                <span className="text-[10px] text-slate-400 block font-normal">
                  {currentStudent ? `Lớp ${currentStudent.class}` : 'Chưa đăng nhập'}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
