import React, { useState, useMemo } from 'react';
import { ExamSubmission, Exam, ClassStats } from '../types';
import { storageService } from '../services/storageService';
import {
  Users,
  Award,
  TrendingUp,
  Download,
  Search,
  Filter,
  Trash2,
  RotateCcw,
  Eye,
  FileSpreadsheet,
  Printer,
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  BarChart3,
  PlusCircle,
  Loader2,
  X,
} from 'lucide-react';

interface Props {
  submissions: ExamSubmission[];
  exams: Exam[];
  onRefreshData: () => void;
  onSelectExamToTake: (exam: Exam) => void;
}

export const TeacherDashboard: React.FC<Props> = ({
  submissions,
  exams,
  onRefreshData,
  onSelectExamToTake,
}) => {
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedExamId, setSelectedExamId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'score_desc' | 'score_asc' | 'name_asc'>('date_desc');
  const [inspectingSubmission, setInspectingSubmission] = useState<ExamSubmission | null>(null);

  // AI Generator Tab / Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('Vật lí nhiệt');
  const [aiQuestionType, setAiQuestionType] = useState<'multiple_choice' | 'true_false' | 'fill_blank'>('multiple_choice');
  const [aiDifficulty, setAiDifficulty] = useState('Vận dụng');
  const [aiLoading, setAiLoading] = useState(false);
  const [generatedQuestion, setGeneratedQuestion] = useState<any | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Filter unique classes
  const availableClasses = useMemo(() => {
    const set = new Set<string>();
    submissions.forEach((s) => {
      if (s.studentClass) set.add(s.studentClass);
    });
    return Array.from(set).sort();
  }, [submissions]);

  // Filtered submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      const matchClass = selectedClass === 'all' || s.studentClass === selectedClass;
      const matchExam = selectedExamId === 'all' || s.examId === selectedExamId;
      const matchQuery =
        !searchQuery.trim() ||
        s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.studentId && s.studentId.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchClass && matchExam && matchQuery;
    });
  }, [submissions, selectedClass, selectedExamId, searchQuery]);

  // Sorted submissions
  const sortedSubmissions = useMemo(() => {
    const list = [...filteredSubmissions];
    if (sortBy === 'date_desc') {
      return list.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }
    if (sortBy === 'score_desc') {
      return list.sort((a, b) => b.score - a.score);
    }
    if (sortBy === 'score_asc') {
      return list.sort((a, b) => a.score - b.score);
    }
    if (sortBy === 'name_asc') {
      return list.sort((a, b) => a.studentName.localeCompare(b.studentName));
    }
    return list;
  }, [filteredSubmissions, sortBy]);

  // Statistics calculation
  const totalSubmissions = submissions.length;
  const avgScore = totalSubmissions
    ? Number((submissions.reduce((sum, s) => sum + s.score, 0) / totalSubmissions).toFixed(2))
    : 0;
  const highestScore = totalSubmissions ? Math.max(...submissions.map((s) => s.score)) : 0;
  const excellentRate = totalSubmissions
    ? Math.round((submissions.filter((s) => s.score >= 8.0).length / totalSubmissions) * 100)
    : 0;
  const passRate = totalSubmissions
    ? Math.round((submissions.filter((s) => s.score >= 5.0).length / totalSubmissions) * 100)
    : 0;

  // Score distribution for histogram (0-2, 2-4, 4-6, 6-8, 8-10)
  const scoreBuckets = useMemo(() => {
    const buckets = [
      { label: '< 5.0 đ', count: 0, color: 'bg-rose-500' },
      { label: '5.0 - 6.4 đ', count: 0, color: 'bg-amber-500' },
      { label: '6.5 - 7.9 đ', count: 0, color: 'bg-blue-500' },
      { label: '8.0 - 10.0 đ', count: 0, color: 'bg-emerald-500' },
    ];
    filteredSubmissions.forEach((s) => {
      if (s.score < 5.0) buckets[0].count += 1;
      else if (s.score < 6.5) buckets[1].count += 1;
      else if (s.score < 8.0) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets;
  }, [filteredSubmissions]);

  // Class stats breakdown table
  const classStats = useMemo(() => {
    return storageService.calculateClassStats(submissions);
  }, [submissions]);

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Xác nhận xóa kết quả bài thi của học sinh "${name}"?`)) {
      storageService.deleteSubmission(id);
      onRefreshData();
    }
  };

  const handleResetSampleData = () => {
    if (window.confirm('Khôi phục danh sách kết quả mẫu?')) {
      storageService.resetSampleData();
      onRefreshData();
    }
  };

  const handleExportCsv = () => {
    storageService.exportToCsv(sortedSubmissions);
  };

  const handlePrint = () => {
    window.print();
  };

  // AI Question generation
  const handleGenerateAiQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    setAiError(null);
    setGeneratedQuestion(null);

    try {
      const res = await fetch('/api/ai/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          questionType: aiQuestionType,
          difficulty: aiDifficulty,
        }),
      });

      const data = await res.json();
      if (data.success && data.question) {
        setGeneratedQuestion(data.question);
      } else {
        setAiError(data.message || 'Không thể tạo câu hỏi.');
      }
    } catch (e: any) {
      setAiError('Lỗi kết nối máy chủ khi gọi AI sinh câu hỏi.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      {/* Top Header Bento Block */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
              Dành Cho Giáo Viên
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Bảng Theo Dõi & Đánh Giá Thường Xuyên
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tổng hợp kết quả 4 dạng thức đánh giá môn Vật Lí 12 theo chuẩn GDPT 2018
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Soạn Đề Mới</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất Excel</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">In Bảng Điểm</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bento Grid Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Tổng Lượt Nộp</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">{totalSubmissions}</div>
          <p className="text-xs text-slate-400 font-medium">Từ {availableClasses.length} lớp học</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Điểm Trung Bình</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-600">{avgScore} <span className="text-sm font-medium text-slate-400">/ 10</span></div>
          <p className="text-xs text-slate-400 font-medium">Cao nhất: <strong className="text-slate-800">{highestScore.toFixed(1)} đ</strong></p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Tỷ Lệ Giỏi (≥ 8.0)</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-amber-500">{excellentRate}%</div>
          <p className="text-xs text-slate-400 font-medium">{submissions.filter((s) => s.score >= 8.0).length} học sinh đạt loại Giỏi</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Tỷ Lệ Đạt (≥ 5.0)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-600">{passRate}%</div>
          <p className="text-xs text-slate-400 font-medium">{submissions.filter((s) => s.score >= 5.0).length} học sinh hoàn thành chuẩn</p>
        </div>
      </div>

      {/* Analytics & Class Comparison Row Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Phổ điểm Histogram */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>Phổ Điểm Toàn Bộ Bài Làm</span>
          </div>

          <div className="space-y-3 pt-2">
            {scoreBuckets.map((bucket, i) => {
              const pct = filteredSubmissions.length
                ? Math.round((bucket.count / filteredSubmissions.length) * 100)
                : 0;
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{bucket.label}</span>
                    <span>
                      {bucket.count} HS ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`${bucket.color} h-full rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bảng Xếp Hạng Lớp Học */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Thống Kê Theo Từng Lớp Học</span>
            </div>
            <span className="text-xs text-slate-400">Sắp xếp theo Điểm TB</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="pb-2.5">Lớp</th>
                  <th className="pb-2.5">Số Bài Nộp</th>
                  <th className="pb-2.5">Điểm TB</th>
                  <th className="pb-2.5">Cao Nhất</th>
                  <th className="pb-2.5">Tỷ Lệ Giỏi</th>
                  <th className="pb-2.5">Tỷ Lệ Đạt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {classStats.map((cs) => (
                  <tr key={cs.className} className="hover:bg-slate-50/80">
                    <td className="py-2.5 font-bold text-blue-700">{cs.className}</td>
                    <td className="py-2.5">{cs.studentCount} HS</td>
                    <td className="py-2.5 font-bold text-indigo-700">{cs.averageScore} đ</td>
                    <td className="py-2.5">{cs.highestScore} đ</td>
                    <td className="py-2.5 text-amber-600 font-semibold">{cs.excellentRate}%</td>
                    <td className="py-2.5 text-emerald-600 font-semibold">{cs.passRate}%</td>
                  </tr>
                ))}
                {classStats.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-4 text-center text-slate-400">
                      Chưa có dữ liệu bài nộp nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Main Filter & Submissions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
        {/* Filters Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên học sinh, mã HS..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Class Filter */}
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none"
            >
              <option value="all">Tất cả các lớp</option>
              {availableClasses.map((c) => (
                <option key={c} value={c}>
                  Lớp {c}
                </option>
              ))}
            </select>

            {/* Exam Filter */}
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none max-w-[220px] truncate"
            >
              <option value="all">Tất cả đề kiểm tra</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>

            {/* Sort Select */}
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:outline-none"
            >
              <option value="date_desc">Nộp mới nhất</option>
              <option value="score_desc">Điểm: Cao ➔ Thấp</option>
              <option value="score_asc">Điểm: Thấp ➔ Cao</option>
              <option value="name_asc">Tên học sinh: A-Z</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetSampleData}
            className="text-xs text-slate-500 hover:text-indigo-600 flex items-center gap-1 transition-colors self-end md:self-auto cursor-pointer font-bold"
            title="Khôi phục dữ liệu mẫu để test"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nạp lại mẫu</span>
          </button>
        </div>

        {/* Submissions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <th className="py-3 px-3">STT</th>
                <th className="py-3 px-3">Họ và Tên</th>
                <th className="py-3 px-3">Lớp</th>
                <th className="py-3 px-3">Bài Kiểm Tra</th>
                <th className="py-3 px-3 text-center">Trò 1 (TN)</th>
                <th className="py-3 px-3 text-center">Trò 2 (Đ/S)</th>
                <th className="py-3 px-3 text-center">Trò 3 (Kéo)</th>
                <th className="py-3 px-3 text-center">Trò 4 (Điền)</th>
                <th className="py-3 px-3 text-right">Tổng Điểm</th>
                <th className="py-3 px-3 text-center">Chi Tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {sortedSubmissions.map((sub, index) => {
                let badgeColor = 'bg-slate-100 text-slate-700';
                if (sub.score >= 8.5) badgeColor = 'bg-emerald-100 text-emerald-900 border-emerald-300';
                else if (sub.score >= 6.5) badgeColor = 'bg-blue-100 text-blue-900 border-blue-300';
                else if (sub.score < 5.0) badgeColor = 'bg-rose-100 text-rose-900 border-rose-300';

                return (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-400">{index + 1}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">
                      <div>{sub.studentName}</div>
                      {sub.studentId && (
                        <div className="text-[10px] text-slate-400 font-normal">SBD: {sub.studentId}</div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 font-bold text-xs border border-blue-200">
                        {sub.studentClass}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-[180px] truncate" title={sub.examTitle}>
                      {sub.examTitle}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700 font-mono text-xs">
                      {sub.gameScores.game1_mcq.earned}/{sub.gameScores.game1_mcq.max}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700 font-mono text-xs">
                      {sub.gameScores.game2_trueFalse.earned}/{sub.gameScores.game2_trueFalse.max}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700 font-mono text-xs">
                      {sub.gameScores.game3_dragDrop.earned}/{sub.gameScores.game3_dragDrop.max}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-700 font-mono text-xs">
                      {sub.gameScores.game4_fillBlank.earned}/{sub.gameScores.game4_fillBlank.max}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className={`inline-block px-2.5 py-1 rounded-xl font-black text-sm border ${badgeColor}`}>
                        {sub.score.toFixed(1)} đ
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInspectingSubmission(sub)}
                          className="p-1.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                          title="Xem chi tiết bài làm của học sinh"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sub.id, sub.studentName)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa bài nộp này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {sortedSubmissions.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400 text-sm">
                    Không tìm thấy bài nộp nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspect Student Submission Modal */}
      {inspectingSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden p-6 shadow-2xl border border-slate-200 flex flex-col space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Bài Làm: {inspectingSubmission.studentName} ({inspectingSubmission.studentClass})
                </h3>
                <p className="text-xs text-slate-500">
                  Đề thi: {inspectingSubmission.examTitle} • Nộp ngày:{' '}
                  {new Date(inspectingSubmission.submittedAt).toLocaleString('vi-VN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingSubmission(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Score pill summary */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between flex-shrink-0">
              <div>
                <span className="text-xs font-semibold text-slate-500">Điểm tổng kết:</span>
                <div className="text-2xl font-black text-indigo-600">
                  {inspectingSubmission.score.toFixed(1)} / 10.0 đ
                </div>
              </div>
              <div className="text-right text-xs space-y-1 text-slate-600">
                <div>Trò 1 (Trắc nghiệm): <strong>{inspectingSubmission.gameScores.game1_mcq.earned}/{inspectingSubmission.gameScores.game1_mcq.max}đ</strong></div>
                <div>Trò 2 (Đúng/Sai): <strong>{inspectingSubmission.gameScores.game2_trueFalse.earned}/{inspectingSubmission.gameScores.game2_trueFalse.max}đ</strong></div>
                <div>Trò 3 (Kéo thả): <strong>{inspectingSubmission.gameScores.game3_dragDrop.earned}/{inspectingSubmission.gameScores.game3_dragDrop.max}đ</strong></div>
                <div>Trò 4 (Điền khuyết): <strong>{inspectingSubmission.gameScores.game4_fillBlank.earned}/{inspectingSubmission.gameScores.game4_fillBlank.max}đ</strong></div>
              </div>
            </div>

            {/* Breakdown item list */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Chi tiết từng câu hỏi:
              </div>
              {inspectingSubmission.breakdown && inspectingSubmission.breakdown.length > 0 ? (
                inspectingSubmission.breakdown.map((item, idx) => (
                  <div
                    key={item.questionId || idx}
                    className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                      item.isFullyCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-slate-800">
                        Câu {idx + 1} ({item.topic}) — {item.type}
                      </span>
                      <span className={item.isFullyCorrect ? 'text-emerald-700' : 'text-rose-700'}>
                        +{item.earnedPoints} / {item.maxPoints} đ
                      </span>
                    </div>
                    <div className="text-slate-700">
                      <strong>Đáp án học sinh:</strong> {typeof item.userAnswer === 'object' ? JSON.stringify(item.userAnswer) : String(item.userAnswer)}
                    </div>
                    <div className="text-slate-900">
                      <strong>Đáp án chuẩn:</strong> {item.correctAnswerText}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 italic">Chi tiết câu hỏi được lưu trữ trong nhật ký bài thi.</p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex-shrink-0 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectingSubmission(null)}
                className="px-5 py-2.5 rounded-2xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generate Question Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">AI Soạn Đề Vật Lí 12 (GDPT 2018)</h3>
                  <p className="text-xs text-slate-500">Tự động sinh câu hỏi theo 4 dạng thức mới</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateAiQuestion} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Chủ đề Vật Lí 12</label>
                  <select
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 font-medium"
                  >
                    <option value="Vật lí nhiệt & Thang nhiệt độ">Vật lí nhiệt</option>
                    <option value="Khí lí tưởng & Định luật chất khí">Khí lí tưởng</option>
                    <option value="Từ trường & Cảm ứng điện từ">Từ trường & Cảm ứng</option>
                    <option value="Vật lí hạt nhân & Năng lượng">Vật lí hạt nhân</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Dạng thức câu hỏi</label>
                  <select
                    value={aiQuestionType}
                    onChange={(e: any) => setAiQuestionType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 font-medium"
                  >
                    <option value="multiple_choice">Trò 1: Trắc nghiệm 4 lựa chọn</option>
                    <option value="true_false">Trò 2: Đúng / Sai (4 ý)</option>
                    <option value="fill_blank">Trò 4: Điền khuyết / Tính số</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Mức độ nhận thức</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 font-medium"
                  >
                    <option value="Nhận biết">Nhận biết</option>
                    <option value="Thông hiểu">Thông hiểu</option>
                    <option value="Vận dụng">Vận dụng</option>
                    <option value="Vận dụng cao">Vận dụng cao</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AI đang biên soạn câu hỏi...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Tạo câu hỏi với Gemini AI</span>
                  </>
                )}
              </button>
            </form>

            {aiError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {aiError}
              </div>
            )}

            {/* Generated Question Display */}
            {generatedQuestion && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div className="font-bold text-indigo-700 uppercase tracking-wider text-[11px]">
                  Câu hỏi vừa được AI tạo:
                </div>
                <div className="text-slate-900 font-semibold leading-relaxed">
                  {generatedQuestion.question || generatedQuestion.context}
                </div>

                {generatedQuestion.options && (
                  <div className="space-y-1 pl-2">
                    {generatedQuestion.options.map((opt: string, i: number) => (
                      <div
                        key={i}
                        className={`p-1.5 rounded-lg ${
                          i === generatedQuestion.correctOptionIndex
                            ? 'bg-emerald-100 text-emerald-900 font-bold'
                            : 'text-slate-700'
                        }`}
                      >
                        {['A', 'B', 'C', 'D'][i]}. {opt}
                      </div>
                    ))}
                  </div>
                )}

                {generatedQuestion.items && (
                  <div className="space-y-1">
                    {generatedQuestion.items.map((it: any, i: number) => (
                      <div key={i} className="p-1.5 bg-white rounded-lg border border-slate-200">
                        <strong>{it.text}</strong> ➔{' '}
                        <span className={it.isCorrect ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                          {it.isCorrect ? 'ĐÚNG' : 'SAI'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {generatedQuestion.explanation && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                    <strong>Lời giải:</strong> {generatedQuestion.explanation}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
