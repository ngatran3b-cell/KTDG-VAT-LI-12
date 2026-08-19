/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Student, Exam, ExamSubmission } from './types';
import { storageService } from './services/storageService';
import { Navbar } from './components/Navbar';
import { StudentLoginModal } from './components/StudentLoginModal';
import { ExamEngine } from './components/ExamEngine';
import { ExamResults } from './components/ExamResults';
import { TeacherDashboard } from './components/TeacherDashboard';
import {
  Atom,
  GraduationCap,
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle,
  Trophy,
  ArrowRight,
  User,
  ListChecks,
  Layers,
  FileQuestion,
  TrendingUp,
  BarChart2,
  Check,
  X,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<'student' | 'teacher'>('student');
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);

  // Quick form state on the student bento card
  const [quickName, setQuickName] = useState('');
  const [quickClass, setQuickClass] = useState('12A1');
  const [isSavedToast, setIsSavedToast] = useState(false);

  // Exams & Submissions State
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([]);

  // Active testing flow state
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [latestSubmission, setLatestSubmission] = useState<ExamSubmission | null>(null);

  // Initialize data on mount
  useEffect(() => {
    const loadedExams = storageService.getExams();
    const loadedSubmissions = storageService.getSubmissions();
    const cachedStudent = storageService.getCurrentStudent();

    setExams(loadedExams);
    setSubmissions(loadedSubmissions);
    if (cachedStudent) {
      setCurrentStudent(cachedStudent);
      setQuickName(cachedStudent.name);
      setQuickClass(cachedStudent.class);
    } else {
      const defaultStudent: Student = {
        name: 'Nguyễn Văn An',
        class: '12A1',
        studentId: 'HS1201',
      };
      setCurrentStudent(defaultStudent);
      setQuickName(defaultStudent.name);
      setQuickClass(defaultStudent.class);
      storageService.setCurrentStudent(defaultStudent);
    }
  }, []);

  const handleRefreshData = () => {
    setSubmissions(storageService.getSubmissions());
    setExams(storageService.getExams());
  };

  const handleSaveStudent = (student: Student) => {
    setCurrentStudent(student);
    setQuickName(student.name);
    setQuickClass(student.class);
    storageService.setCurrentStudent(student);
  };

  const handleQuickSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || !quickClass.trim()) return;
    const updated: Student = {
      name: quickName.trim(),
      class: quickClass.trim(),
      studentId: currentStudent?.studentId || 'HS1201',
    };
    setCurrentStudent(updated);
    storageService.setCurrentStudent(updated);
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 2000);
  };

  const handleStartExam = (exam: Exam) => {
    if (!currentStudent) {
      setIsStudentModalOpen(true);
      return;
    }
    setActiveExam(exam);
    setLatestSubmission(null);
  };

  const handleFinishExam = (submission: ExamSubmission) => {
    storageService.saveSubmission(submission);
    setLatestSubmission(submission);
    handleRefreshData();
  };

  const handleExitExam = () => {
    if (window.confirm('Bạn có chắc muốn thoát bài thi hiện tại? Tiến trình chưa nộp sẽ không được lưu.')) {
      setActiveExam(null);
      setLatestSubmission(null);
    }
  };

  // Filter history of the current student
  const studentSubmissions = submissions.filter(
    (s) => currentStudent && s.studentName === currentStudent.name && s.studentClass === currentStudent.class
  );

  const studentAvgScore =
    studentSubmissions.length > 0
      ? (studentSubmissions.reduce((sum, s) => sum + s.score, 0) / studentSubmissions.length).toFixed(1)
      : '0.0';

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Bento Top Header */}
      <Navbar
        currentMode={currentMode}
        onChangeMode={(mode) => {
          setCurrentMode(mode);
          setActiveExam(null);
          setLatestSubmission(null);
        }}
        currentStudent={currentStudent}
        onOpenStudentModal={() => setIsStudentModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-12">
        {/* --- TEACHER VIEW --- */}
        {currentMode === 'teacher' && (
          <TeacherDashboard
            submissions={submissions}
            exams={exams}
            onRefreshData={handleRefreshData}
            onSelectExamToTake={(exam) => {
              setCurrentMode('student');
              handleStartExam(exam);
            }}
          />
        )}

        {/* --- STUDENT VIEW --- */}
        {currentMode === 'student' && (
          <>
            {/* 1. Exam In Progress */}
            {activeExam && !latestSubmission && (
              <ExamEngine
                exam={activeExam}
                student={currentStudent!}
                onFinishExam={handleFinishExam}
                onExitExam={handleExitExam}
              />
            )}

            {/* 2. Exam Result & Review */}
            {activeExam && latestSubmission && (
              <ExamResults
                exam={activeExam}
                submission={latestSubmission}
                onRetakeExam={() => {
                  setLatestSubmission(null);
                }}
                onSelectOtherExam={() => {
                  setActiveExam(null);
                  setLatestSubmission(null);
                }}
                onViewTeacherDashboard={() => {
                  setCurrentMode('teacher');
                  setActiveExam(null);
                  setLatestSubmission(null);
                }}
              />
            )}

            {/* 3. Student Bento Grid Home Screen */}
            {!activeExam && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-5 animate-in fade-in duration-300">
                {/* --- BENTO TOP ROW --- */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {/* Bento Tile 1: Student Profile Card (col-span-4) */}
                  <section className="md:col-span-4 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          Thông tin Học sinh
                        </h2>
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      </div>

                      <form onSubmit={handleQuickSaveStudent} className="space-y-3">
                        <div>
                          <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
                            Họ và Tên
                          </label>
                          <input
                            type="text"
                            value={quickName}
                            onChange={(e) => setQuickName(e.target.value)}
                            placeholder="Nguyễn Văn An"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
                              Lớp
                            </label>
                            <input
                              type="text"
                              value={quickClass}
                              onChange={(e) => setQuickClass(e.target.value)}
                              placeholder="12A1"
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] uppercase font-bold text-slate-500 ml-1">
                              Mã HS
                            </label>
                            <input
                              type="text"
                              disabled
                              value={currentStudent?.studentId || 'HS1201'}
                              className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-500 font-mono"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl font-bold text-xs shadow-md shadow-blue-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {isSavedToast ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Đã lưu thành công!</span>
                            </>
                          ) : (
                            <span>Xác nhận thông tin</span>
                          )}
                        </button>
                      </form>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Đã làm: <strong className="text-slate-800 font-bold">{studentSubmissions.length}</strong> bài</span>
                      <span>Điểm TB: <strong className="text-blue-600 font-bold">{studentAvgScore}/10</strong></span>
                    </div>
                  </section>

                  {/* Bento Tile 2: Hero Action Card (col-span-5) */}
                  <section className="md:col-span-5 bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 text-white rounded-3xl p-6 shadow-sm border border-slate-800/50 relative overflow-hidden flex flex-col justify-between">
                    <div className="relative z-10 space-y-3">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-md">
                        <span className="w-2 h-2 rounded-full bg-blue-300 animate-ping"></span>
                        <span>Đánh Giá Năng Lực Chuẩn GDPT 2018</span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                        Kiểm Tra Thường Xuyên Vật Lí 12
                      </h2>

                      <p className="text-xs text-blue-100/90 leading-relaxed">
                        Hệ thống 4 dạng thức tích hợp: Trắc nghiệm 4 lựa chọn, Đúng/Sai đa ý, Kéo thả ghép nối và Điền khuyết công thức.
                      </p>
                    </div>

                    <div className="relative z-10 pt-4 flex flex-wrap items-center gap-3">
                      {exams.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleStartExam(exams[0])}
                          className="px-4 py-2.5 rounded-xl bg-white text-blue-900 font-bold text-xs sm:text-sm shadow-md hover:bg-blue-50 transition-all cursor-pointer flex items-center gap-2"
                        >
                          <Play className="w-4 h-4 fill-blue-900 text-blue-900" />
                          <span>Làm bài Đề Số 1 ngay</span>
                        </button>
                      )}
                    </div>

                    <div className="absolute -right-8 -bottom-8 w-44 h-44 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
                  </section>

                  {/* Bento Tile 3: Teacher / Progress Quick Tile (col-span-3) */}
                  <section className="md:col-span-3 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                          Tổng quan hệ thống
                        </h2>
                        <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                          Khối 12
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-blue-50/80 border border-blue-100 rounded-2xl">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-2xs">
                              &Omega;
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">Sổ Điểm Giáo Viên</p>
                              <p className="text-[10px] text-slate-500">{submissions.length} lượt đã nộp</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCurrentMode('teacher')}
                            className="text-xs font-bold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                          >
                            Xem
                          </button>
                        </div>

                        {/* Distribution mini bars */}
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Phân bố điểm mẫu</p>
                          <div className="flex items-end gap-1.5 h-14 px-1">
                            <div className="flex-1 bg-slate-200 rounded-t-md h-[25%]" title="0-4.9 điểm"></div>
                            <div className="flex-1 bg-blue-200 rounded-t-md h-[45%]" title="5.0-6.4 điểm"></div>
                            <div className="flex-1 bg-blue-400 rounded-t-md h-[75%]" title="6.5-7.9 điểm"></div>
                            <div className="flex-1 bg-blue-600 rounded-t-md h-[95%]" title="8.0-10 điểm"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCurrentMode('teacher')}
                      className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer text-center"
                    >
                      Bảng Điều Khiển Giáo Viên
                    </button>
                  </section>
                </div>

                {/* --- BENTO 4 GAME FORMATS SHOWCASE ROW --- */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span>Cấu Trúc 4 Trò Đánh Giá GDPT 2018</span>
                    </h2>
                    <span className="text-xs text-slate-400">Được tích hợp đầy đủ trong từng đề</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Game 1 Bento Card (col-span-4) */}
                    <section className="md:col-span-3 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                            Trò 1: Trắc Nghiệm
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-slate-800 mb-2">
                          Khách quan 4 lựa chọn (A, B, C, D)
                        </h3>
                        <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                          Kiểm tra kiến thức lý thuyết cốt lõi, công thức và bài tập tính toán cơ bản.
                        </p>

                        <div className="space-y-1.5">
                          <div className="p-2 rounded-xl border border-slate-100 bg-slate-50 flex items-center gap-2 text-xs">
                            <span className="w-5 h-5 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">A</span>
                            <span className="text-slate-700 text-[11px] font-medium">Chọn 1 đáp án đúng</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-blue-600 uppercase">Trọng số: 4.5 Điểm</span>
                    </section>

                    {/* Game 2 Bento Card (col-span-3 - Dark Bento Tile) */}
                    <section className="md:col-span-3 bg-[#1e293b] rounded-3xl p-5 shadow-xl border border-slate-800 text-white flex flex-col justify-between space-y-3 relative overflow-hidden">
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase border border-emerald-500/30">
                            Trò 2: Đúng / Sai
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-white mb-2">
                          Đánh giá 4 nhận định (a, b, c, d)
                        </h3>
                        <div className="p-2.5 bg-white/5 rounded-2xl border border-white/10 mb-2 space-y-2">
                          <p className="text-[11px] text-slate-300 italic">"Nhiệt lượng làm tăng nội năng của hệ..."</p>
                          <div className="flex gap-1.5">
                            <span className="flex-1 bg-red-500/20 text-red-300 text-[10px] font-bold py-1 text-center rounded-lg border border-red-500/30">SAI</span>
                            <span className="flex-1 bg-emerald-500/20 text-emerald-300 text-[10px] font-bold py-1 text-center rounded-lg border border-emerald-500/30">ĐÚNG</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 uppercase relative z-10">Thang điểm lũy tiến 1.0đ</span>
                      <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
                    </section>

                    {/* Game 3 Bento Card (col-span-3) */}
                    <section className="md:col-span-3 bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                            Trò 3: Kéo Thả
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-slate-800 mb-2">
                          Ghép nối & Phân loại nội dung
                        </h3>
                        <div className="p-2.5 bg-slate-50 rounded-2xl border border-dashed border-slate-200 mb-2">
                          <div className="flex gap-1.5 justify-center">
                            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-700 shadow-2xs">Joule (J)</span>
                            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-slate-700 shadow-2xs">Kelvin (K)</span>
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase">Tương tác trực quan</span>
                    </section>

                    {/* Game 4 Bento Card (col-span-3 - Warm Yellow Bento Tile) */}
                    <section className="md:col-span-3 bg-[#fde68a] rounded-3xl p-5 border border-amber-300 shadow-sm text-amber-900 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                            Trò 4: Điền Khuyết
                          </span>
                        </div>
                        <h3 className="text-xs font-bold text-amber-950 mb-2">
                          Tính toán & Điền số liệu
                        </h3>
                        <div className="bg-white/60 p-2.5 rounded-2xl border border-amber-300 text-[11px] font-medium leading-relaxed mb-2">
                          <p>Hiệu suất động cơ nhiệt: <span className="border-b-2 border-amber-700 font-bold px-1 text-blue-700">H = A/Q₁</span></p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-amber-800 uppercase">Tự luận ngắn chuẩn xác</span>
                    </section>
                  </div>
                </div>

                {/* --- BENTO EXAMS LIST SECTION --- */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600" />
                      <span>Danh Sách Đề Đánh Giá Thường Xuyên Vật Lí 12</span>
                    </h2>
                    <span className="text-xs text-slate-400 font-medium">{exams.length} đề thi sẵn sàng</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {exams.map((exam, idx) => {
                      const prevSubmission = studentSubmissions.find((s) => s.examId === exam.id);

                      return (
                        <div
                          key={exam.id}
                          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-300 transition-all p-5 flex flex-col justify-between space-y-4 group"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                                {exam.topic}
                              </span>
                              <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{exam.durationMinutes} phút</span>
                              </div>
                            </div>

                            <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors leading-snug">
                              {exam.title}
                            </h3>

                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                              {exam.description}
                            </p>

                            <div className="pt-1 flex items-center gap-2 text-[11px] text-slate-600 font-medium">
                              <ListChecks className="w-3.5 h-3.5 text-indigo-600" />
                              <span>{exam.questions.length} câu hỏi • Trọn bộ 4 trò</span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                            {prevSubmission ? (
                              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                                <span>Điểm: {prevSubmission.score.toFixed(1)}/10</span>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 font-medium">Chưa làm bài</span>
                            )}

                            <button
                              type="button"
                              onClick={() => handleStartExam(exam)}
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-200 transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <span>{prevSubmission ? 'Làm lại' : 'Bắt đầu'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Student Recent Submissions History */}
                {studentSubmissions.length > 0 && (
                  <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        <span>Lịch Sử Bài Làm Của Em ({studentSubmissions.length} lượt)</span>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {studentSubmissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-slate-800 text-sm">{sub.examTitle}</div>
                            <div className="text-xs text-slate-400">
                              Nộp lúc: {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 font-black text-sm">
                              {sub.score.toFixed(1)} / 10 đ
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Student Login & Profile Modal */}
      <StudentLoginModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        onSaveStudent={handleSaveStudent}
        initialStudent={currentStudent}
      />
    </div>
  );
}
