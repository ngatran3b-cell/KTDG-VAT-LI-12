import { Exam, ExamSubmission, ClassStats } from '../types';
import { MOCK_EXAMS } from '../data/mockExams';
import { INITIAL_SUBMISSIONS } from '../data/initialSubmissions';

const STORAGE_KEY_SUBMISSIONS = 'physitest12_submissions_v1';
const STORAGE_KEY_CUSTOM_EXAMS = 'physitest12_custom_exams_v1';
const STORAGE_KEY_CURRENT_STUDENT = 'physitest12_current_student_v1';

export const storageService = {
  // Get all exams (built-in + custom created by teacher)
  getExams(): Exam[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOM_EXAMS);
      const customExams: Exam[] = stored ? JSON.parse(stored) : [];
      return [...MOCK_EXAMS, ...customExams];
    } catch {
      return MOCK_EXAMS;
    }
  },

  saveCustomExam(exam: Exam): void {
    try {
      const current = this.getCustomExams();
      const updated = [exam, ...current];
      localStorage.setItem(STORAGE_KEY_CUSTOM_EXAMS, JSON.stringify(updated));
    } catch (e) {
      console.error('Save custom exam error', e);
    }
  },

  getCustomExams(): Exam[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CUSTOM_EXAMS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  // Submissions
  getSubmissions(): ExamSubmission[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SUBMISSIONS);
      if (stored) {
        return JSON.parse(stored);
      }
      // Initialize with default submissions
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(INITIAL_SUBMISSIONS));
      return INITIAL_SUBMISSIONS;
    } catch {
      return INITIAL_SUBMISSIONS;
    }
  },

  saveSubmission(submission: ExamSubmission): void {
    try {
      const list = this.getSubmissions();
      const updated = [submission, ...list.filter(s => s.id !== submission.id)];
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(updated));

      // Try server sync asynchronously
      fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      }).catch((err) => console.log('Server sync silent error', err));
    } catch (e) {
      console.error('Save submission error', e);
    }
  },

  deleteSubmission(id: string): void {
    try {
      const list = this.getSubmissions();
      const updated = list.filter((s) => s.id !== id);
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(updated));
      fetch(`/api/submissions/${id}`, { method: 'DELETE' }).catch(() => {});
    } catch (e) {
      console.error('Delete submission error', e);
    }
  },

  clearAllSubmissions(): void {
    try {
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify([]));
      fetch('/api/submissions/clear', { method: 'POST' }).catch(() => {});
    } catch (e) {
      console.error('Clear submissions error', e);
    }
  },

  resetSampleData(): void {
    try {
      localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(INITIAL_SUBMISSIONS));
    } catch (e) {
      console.error('Reset sample error', e);
    }
  },

  // Student Profile Cache
  getCurrentStudent(): { name: string; class: string; studentId?: string } | null {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CURRENT_STUDENT);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  },

  setCurrentStudent(student: { name: string; class: string; studentId?: string }): void {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT_STUDENT, JSON.stringify(student));
    } catch (e) {
      console.error('Save student profile error', e);
    }
  },

  // Statistics calculation helper
  calculateClassStats(submissions: ExamSubmission[]): ClassStats[] {
    const classMap: Record<string, ExamSubmission[]> = {};

    submissions.forEach((s) => {
      const cls = s.studentClass.trim().toUpperCase() || 'Khác';
      if (!classMap[cls]) classMap[cls] = [];
      classMap[cls].push(s);
    });

    return Object.entries(classMap).map(([className, subs]) => {
      const scores = subs.map((s) => s.score);
      const total = scores.reduce((sum, sc) => sum + sc, 0);
      const avg = scores.length ? Number((total / scores.length).toFixed(2)) : 0;
      const highest = Math.max(...scores, 0);
      const lowest = Math.min(...scores, 0);
      const passCount = scores.filter((sc) => sc >= 5.0).length;
      const excellentCount = scores.filter((sc) => sc >= 8.0).length;

      return {
        className,
        studentCount: subs.length,
        averageScore: avg,
        highestScore: highest,
        lowestScore: lowest,
        passRate: Number(((passCount / subs.length) * 100).toFixed(1)),
        excellentRate: Number(((excellentCount / subs.length) * 100).toFixed(1)),
      };
    }).sort((a, b) => b.averageScore - a.averageScore);
  },

  // Export to CSV
  exportToCsv(submissions: ExamSubmission[]): void {
    if (!submissions.length) return;

    const headers = [
      'STT',
      'Họ và Tên',
      'Lớp',
      'Mã HS',
      'Bài Kiểm Tra',
      'Thời Gian Nộp',
      'Thời Gian Làm (giây)',
      'Tổng Điểm (thang 10)',
      'Phần Trăm (%)',
      'Trò 1 (Trắc nghiệm)',
      'Trò 2 (Đúng/Sai)',
      'Trò 3 (Kéo thả)',
      'Trò 4 (Điền khuyết)',
    ];

    const rows = submissions.map((s, idx) => [
      idx + 1,
      `"${s.studentName.replace(/"/g, '""')}"`,
      `"${s.studentClass}"`,
      `"${s.studentId || ''}"`,
      `"${s.examTitle.replace(/"/g, '""')}"`,
      `"${new Date(s.submittedAt).toLocaleString('vi-VN')}"`,
      s.timeSpentSeconds,
      s.score.toFixed(2),
      `${s.percentage}%`,
      `${s.gameScores.game1_mcq.earned}/${s.gameScores.game1_mcq.max}`,
      `${s.gameScores.game2_trueFalse.earned}/${s.gameScores.game2_trueFalse.max}`,
      `${s.gameScores.game3_dragDrop.earned}/${s.gameScores.game3_dragDrop.max}`,
      `${s.gameScores.game4_fillBlank.earned}/${s.gameScores.game4_fillBlank.max}`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Bang_Diem_VatLi12_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
