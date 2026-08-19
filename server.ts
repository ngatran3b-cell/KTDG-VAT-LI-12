import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "5mb" }));

  // In-memory submissions store fallback
  let submissions: any[] = [];

  // Helper for lazy GoogleGenAI
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not configured in environment.");
      }
      aiClient = new GoogleGenAI({ apiKey });
    }
    return aiClient;
  }

  // --- API Routes ---

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Get all submissions
  app.get("/api/submissions", (_req, res) => {
    res.json({ success: true, data: submissions });
  });

  // Save new submission
  app.post("/api/submissions", (req, res) => {
    const submission = req.body;
    if (!submission || !submission.studentName || !submission.studentClass) {
      return res.status(400).json({ success: false, message: "Thiếu thông tin học sinh" });
    }
    const record = {
      ...submission,
      id: submission.id || `sub_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      submittedAt: submission.submittedAt || new Date().toISOString(),
    };
    submissions.unshift(record);
    res.json({ success: true, data: record });
  });

  // Delete submission
  app.delete("/api/submissions/:id", (req, res) => {
    const { id } = req.params;
    submissions = submissions.filter((s) => s.id !== id);
    res.json({ success: true, message: "Đã xóa kết quả" });
  });

  // Clear all submissions
  app.post("/api/submissions/clear", (_req, res) => {
    submissions = [];
    res.json({ success: true, message: "Đã xóa toàn bộ kết quả" });
  });

  // AI Tutor / Physics Explanation endpoint
  app.post("/api/ai/explain", async (req, res) => {
    try {
      const { questionText, studentAnswer, correctAnswer, questionType, topic } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          success: true,
          explanation: `[Chế độ giải thích tiêu chuẩn]: Đối với câu hỏi về chủ đề ${topic || "Vật Lí 12"}, đáp án đúng là: ${correctAnswer}. Học sinh lưu ý nắm vững công thức lý thuyết và các đơn vị chuẩn trong hệ SI để tránh nhầm lẫn.`,
        });
      }

      const ai = getAI();
      const prompt = `
Bạn là giáo viên chuyên gia môn Vật Lí 12 (Chương trình GDPT 2018 Việt Nam).
Hãy giải thích ngắn gọn, sư phạm, dễ hiểu và truyền cảm hứng cho học sinh THPT:

Chủ đề: ${topic || "Vật Lí 12"}
Dạng câu hỏi: ${questionType || "Trắc nghiệm"}
Đề bài: ${questionText}
Học sinh đã chọn/trả lời: ${studentAnswer || "Chưa trả lời"}
Đáp án chuẩn: ${correctAnswer}

Yêu cầu giải thích:
1. Bản chất vật lí và hiện tượng liên quan.
2. Công thức hoặc định luật áp dụng (viết rõ ràng).
3. Các bước giải ngắn gọn, chỉ ra lỗi sai thường gặp của học sinh (nếu học sinh trả lời sai).
4. Mẹo ghi nhớ hoặc lời dặn dò của giáo viên.
Trình bày bằng Markdown đẹp mắt, có gạch đầu dòng rõ ràng.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      const explanation = response.text || "Không có lời giải thích.";
      res.json({ success: true, explanation });
    } catch (error: any) {
      console.error("AI Explain error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi tạo lời giải AI: " + (error.message || "Không xác định"),
      });
    }
  });

  // AI Generate Question endpoint for Teachers
  app.post("/api/ai/generate-question", async (req, res) => {
    try {
      const { topic, questionType, difficulty } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(400).json({
          success: false,
          message: "Cần cấu hình GEMINI_API_KEY để sử dụng tính năng sinh câu hỏi AI.",
        });
      }

      const ai = getAI();
      const prompt = `
Bạn là chuyên gia biên soạn đề thi môn Vật Lí 12 (Chương trình mới GDPT 2018).
Hãy tạo 1 câu hỏi kiểm tra đánh giá thường xuyên mới cho học sinh lớp 12 theo yêu cầu sau:
- Chủ đề: ${topic || "Vật lí nhiệt"}
- Dạng câu hỏi: ${questionType || "multiple_choice"} (multiple_choice | true_false | drag_drop | fill_blank)
- Mức độ: ${difficulty || "Thông hiểu"}

Định dạng trả về duy nhất là JSON hợp lệ (không kèm markdown code fence) theo cấu trúc:
Nếu multiple_choice:
{
  "type": "multiple_choice",
  "question": "Nội dung câu hỏi",
  "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
  "correctOptionIndex": 0,
  "explanation": "Lời giải chi tiết"
}
Nếu true_false:
{
  "type": "true_false",
  "context": "Đoạn thông tin/bối cảnh đề bài",
  "items": [
    { "text": "Ý a", "isCorrect": true, "explanation": "Giải thích" },
    { "text": "Ý b", "isCorrect": false, "explanation": "Giải thích" },
    { "text": "Ý c", "isCorrect": true, "explanation": "Giải thích" },
    { "text": "Ý d", "isCorrect": false, "explanation": "Giải thích" }
  ]
}
Nếu fill_blank:
{
  "type": "fill_blank",
  "question": "Nội dung câu hỏi tính toán hoặc lý thuyết",
  "blankPrompt": "Gợi ý điền",
  "acceptedAnswers": ["đáp án 1", "đáp án 2"],
  "unit": "đơn vị (nếu có)",
  "explanation": "Lời giải chi tiết"
}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
      });

      let cleanText = response.text?.trim() || "{}";
      if (cleanText.startsWith("```json")) {
        cleanText = cleanText.replace(/^```json/, "").replace(/```$/, "").trim();
      } else if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```/, "").replace(/```$/, "").trim();
      }

      const parsedQuestion = JSON.parse(cleanText);
      res.json({ success: true, question: parsedQuestion });
    } catch (error: any) {
      console.error("AI Gen Question error:", error);
      res.status(500).json({
        success: false,
        message: "Lỗi sinh câu hỏi: " + (error.message || "Không xác định"),
      });
    }
  });

  // --- Vite / Static Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PhysiTest 12 server is running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
