import React, { useState } from 'react';
import {
  CheckCircle,
  Clock,
  FileUp,
  Lock,
  ShieldCheck,
  Award,
  HardDrive,
} from 'lucide-react';
import { Assignment, User } from '../types';

interface Props {
  assignments: Assignment[];
  currentUser: User;
  onRefresh: () => void;
}

export const AssignmentsView: React.FC<Props> = ({ assignments, currentUser, onRefresh }) => {
  const [selectedFile, setSelectedFile] = useState<Record<string, File | null>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [gradeInputs, setGradeInputs] = useState<Record<string, { score: string; feedback: string }>>({});

  const handleSubmit = async (assignmentId: string) => {
    setSubmittingId(assignmentId);
    const formData = new FormData();
    formData.append('studentId', currentUser.id);
    formData.append('studentCode', currentUser.code);
    formData.append('studentName', currentUser.name);
    formData.append('note', notes[assignmentId] || '');
    const file = selectedFile[assignmentId];
    if (file) {
      formData.append('file', file);
    } else {
      formData.append('fileName', `${currentUser.code}_BaoCao_${assignmentId}.pdf`);
    }

    await fetch(`/api/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: formData,
    });
    setSubmittingId(null);
    setSelectedFile((prev) => ({ ...prev, [assignmentId]: null }));
    setNotes((prev) => ({ ...prev, [assignmentId]: '' }));
    onRefresh();
  };

  const handleGrade = async (assignmentId: string, submissionId: string) => {
    const input = gradeInputs[submissionId];
    if (!input || !input.score) return;
    await fetch(`/api/assignments/${assignmentId}/grade`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        submissionId,
        score: Number(input.score),
        feedback: input.feedback || 'Đã chấm điểm trên hệ thống PTIT LMS.',
      }),
    });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Quản lý Bài tập & Nộp bài trực tuyến (Amazon S3 + SSE-KMS)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Mỗi tệp bài nộp được lưu trữ kèm S3 Versioning, mã hóa AES-256 (AWS KMS) và sao lưu chéo vùng (CRR).
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          S3 Bucket Versioning: ENABLED
        </div>
      </div>

      <div className="space-y-5">
        {assignments.map((asg) => (
          <div
            key={asg.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="border-b border-slate-100 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-red-100 px-2.5 py-0.5 font-mono text-xs font-bold text-red-800">
                    {asg.courseId}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">{asg.title}</h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Hạn nộp: {asg.dueDate}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{asg.description}</p>
            </div>

            {/* Student Upload Area */}
            {currentUser.role === 'student' && (
              <div className="border-b border-slate-100 bg-slate-50/70 p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-3 transition hover:border-red-500">
                    <FileUp className="h-5 w-5 text-red-600" />
                    <div className="text-sm">
                      <span className="font-semibold text-slate-800">
                        {selectedFile[asg.id]?.name || 'Chọn tệp bài làm (PDF, DOCX, ZIP)...'}
                      </span>
                      <p className="text-xs text-slate-500">
                        Tải lên trực tiếp qua Presigned URL → mã hóa KMS AES-256
                      </p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) =>
                        setSelectedFile((prev) => ({
                          ...prev,
                          [asg.id]: e.target.files?.[0] || null,
                        }))
                      }
                    />
                  </label>
                  <input
                    type="text"
                    value={notes[asg.id] || ''}
                    onChange={(e) => setNotes((prev) => ({ ...prev, [asg.id]: e.target.value }))}
                    placeholder="Ghi chú bài nộp (tùy chọn)..."
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm md:w-64"
                  />
                  <button
                    disabled={submittingId === asg.id}
                    onClick={() => handleSubmit(asg.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-red-800 disabled:opacity-60"
                  >
                    <HardDrive className="h-4 w-4" />
                    {submittingId === asg.id ? 'Đang tải lên S3...' : 'Nộp bài lên S3'}
                  </button>
                </div>
              </div>
            )}

            {/* Submissions List */}
            <div className="p-5">
              <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Danh sách bài nộp ({asg.submissions.length})
              </h4>
              {asg.submissions.length === 0 ? (
                <p className="mt-2 text-sm text-slate-400">Chưa có bài nộp nào cho bài tập này.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {asg.submissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                    >
                      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">{sub.studentName}</span>
                            <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                              {sub.studentCode}
                            </span>
                            <span className="text-xs text-slate-500">• {sub.submittedAt}</span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-red-700">{sub.fileName}</span>
                            <span className="text-slate-400">({sub.fileSize})</span>
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-mono text-[11px] text-emerald-700">
                              <Lock className="h-3 w-3" />
                              {sub.kmsEncryption}
                            </span>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                              {sub.versionId}
                            </span>
                          </div>
                          <div className="mt-1 font-mono text-[11px] text-slate-400">
                            {sub.s3Key}
                          </div>
                        </div>

                        <div className="shrink-0">
                          {sub.score !== null ? (
                            <div className="rounded-xl bg-emerald-50 px-4 py-2 text-right">
                              <div className="flex items-center justify-end gap-1 text-lg font-extrabold text-emerald-700">
                                <Award className="h-4 w-4" />
                                {sub.score} / {asg.maxScore}
                              </div>
                              <p className="text-xs text-emerald-800">{sub.feedback}</p>
                            </div>
                          ) : currentUser.role === 'lecturer' || currentUser.role === 'admin' ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                max="10"
                                placeholder="Điểm"
                                value={gradeInputs[sub.id]?.score || ''}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({
                                    ...prev,
                                    [sub.id]: {
                                      score: e.target.value,
                                      feedback: prev[sub.id]?.feedback || '',
                                    },
                                  }))
                                }
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                              <input
                                type="text"
                                placeholder="Nhận xét..."
                                value={gradeInputs[sub.id]?.feedback || ''}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({
                                    ...prev,
                                    [sub.id]: {
                                      score: prev[sub.id]?.score || '',
                                      feedback: e.target.value,
                                    },
                                  }))
                                }
                                className="w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                              />
                              <button
                                onClick={() => handleGrade(asg.id, sub.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle className="h-3.5 w-3.5" />
                                Lưu điểm
                              </button>
                            </div>
                          ) : (
                            <span className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800">
                              Chờ chấm điểm
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
