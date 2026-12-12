import { BookCheck, Layers } from "lucide-react";
import { ExamSelector } from "../components/ExamSelector";
import type { ExamData } from "../data/examSchema";
import type { StoredAppData } from "../utils/storage";

interface ExamSetsPageProps {
  exams: ExamData[];
  activeExamId: string;
  progress: StoredAppData;
  onSelectExam: (examId: string) => void;
  onStartPractice: (examId: string) => void;
  onStartMockExam: (examId: string) => void;
}

export function ExamSetsPage({
  exams,
  activeExamId,
  progress,
  onSelectExam,
  onStartPractice,
  onStartMockExam,
}: ExamSetsPageProps) {
  const worksheetCount = exams.filter((e) => e.sourceType === "worksheet").length;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-600 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <Layers className="w-3.5 h-3.5" />
              Trung tâm Luyện đề • {exams.length} bộ đề sẵn sàng
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Chọn bộ đề để Luyện tập hoặc Thi thử
            </h1>
            <p className="text-sm sm:text-base text-emerald-50 leading-relaxed">
              Tất cả các bộ đề luyện nâng cao ({worksheetCount} bộ đề) và đề ITMC chính thức đều tập trung tại đây. Mọi đề mới nạp vào app sẽ tự động xuất hiện trong mục này.
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/20 px-5 py-4 text-center shrink-0">
            <BookCheck className="w-7 h-7 text-emerald-200 mx-auto mb-1" />
            <div className="text-2xl font-extrabold">{exams.length}</div>
            <div className="text-xs text-emerald-100 font-semibold">Tổng số bộ đề</div>
          </div>
        </div>
      </section>

      <ExamSelector
        exams={exams}
        activeExamId={activeExamId}
        progress={progress}
        onSelectExam={onSelectExam}
        onStartPractice={onStartPractice}
        onStartMockExam={onStartMockExam}
      />
    </div>
  );
}
