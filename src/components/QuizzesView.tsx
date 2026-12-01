import React, { useState } from 'react';
import { Award, CheckCircle2, ClipboardCheck, Clock, Send } from 'lucide-react';
import { Quiz, User } from '../types';

interface Props {
  quizzes: Quiz[];
  currentUser: User;
  onRefresh: () => void;
}

export const QuizzesView: React.FC<Props> = ({ quizzes, currentUser, onRefresh }) => {
  const quiz = quizzes[0];
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [lastResult, setLastResult] = useState<{
    score: number;
    correctCount: number;
    totalQuestions: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!quiz) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    const answerArray = quiz.questions.map((_, idx) =>
      answers[idx] !== undefined ? answers[idx] : -1
    );
    const res = await fetch(`/api/quizzes/${quiz.id}/attempt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentId: currentUser.id,
        studentName: currentUser.name,
        studentCode: currentUser.code,
        answers: answerArray,
      }),
    });
    const data = await res.json();
    setLastResult(data);
    setSubmitting(false);
    onRefresh();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="rounded bg-red-100 px-2.5 py-0.5 font-mono text-xs font-bold text-red-800">
                {quiz.courseId} • Trắc nghiệm trực tuyến
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">{quiz.title}</h2>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700">
              <Clock className="h-4 w-4 text-red-600" />
              Thời gian: {quiz.durationMinutes} phút
            </div>
          </div>

          {lastResult && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <Award className="h-8 w-8 text-emerald-600" />
                <div>
                  <h4 className="font-bold text-emerald-900">
                    Kết quả bài thi đã được ghi vào Amazon RDS Multi-AZ!
                  </h4>
                  <p className="text-sm text-emerald-700">
                    Bạn trả lời đúng {lastResult.correctCount}/{lastResult.totalQuestions} câu hỏi.
                  </p>
                </div>
              </div>
              <div className="text-3xl font-extrabold text-emerald-700">
                {lastResult.score}/10
              </div>
            </div>
          )}

          <div className="mt-5 space-y-6">
            {quiz.questions.map((q, qIdx) => (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <p className="font-semibold text-slate-900">
                  Câu {qIdx + 1}: {q.question}
                </p>
                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition ${
                          selected
                            ? 'border-red-600 bg-red-50 font-semibold text-red-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                            selected
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-slate-300 text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Đã chọn {Object.keys(answers).length}/{quiz.questions.length} câu • Tự động lưu phiên qua ElastiCache Redis
            </span>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-red-800 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Đang chấm điểm...' : 'Nộp bài & Chấm tự động'}
            </button>
          </div>
        </div>
      </div>

      {/* Attempt History */}
      <div className="lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900">
            <ClipboardCheck className="h-5 w-5 text-red-700" />
            Lịch sử điểm thi (RDS PostgreSQL)
          </h3>
          <div className="mt-4 space-y-3">
            {quiz.attempts.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
              >
                <div>
                  <div className="font-semibold text-slate-900">{att.studentName}</div>
                  <div className="font-mono text-xs text-slate-500">
                    {att.studentCode} • {att.completedAt}
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {att.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
