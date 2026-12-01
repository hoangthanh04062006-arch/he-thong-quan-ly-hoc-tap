import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Cloud,
  FileText,
  PlayCircle,
  Plus,
  Users,
  Video,
  Award,
  ExternalLink,
} from 'lucide-react';
import { Course, User } from '../types';

interface Props {
  courses: Course[];
  currentUser: User;
  onRefresh: () => void;
}

export const CoursesView: React.FC<Props> = ({ courses, currentUser, onRefresh }) => {
  const [selectedId, setSelectedId] = useState<string>(courses[0]?.id || '');
  const [filterProgram, setFilterProgram] = useState<'all' | 'dh' | 'cd'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonType, setNewLessonType] = useState<'video' | 'pdf'>('video');
  const [newLessonDuration, setNewLessonDuration] = useState('35 phút');
  const [activeLessonPreview, setActiveLessonPreview] = useState<{
    title: string;
    cdnUrl: string;
    s3Key: string;
    type: string;
  } | null>(null);

  const filteredCourses = courses.filter((c) => {
    if (filterProgram === 'dh') return c.programType.includes('Đại học');
    if (filterProgram === 'cd') return c.programType.includes('Cao đẳng');
    return true;
  });

  const selectedCourse =
    filteredCourses.find((c) => c.id === selectedId) || filteredCourses[0] || courses[0];

  const handleToggleLesson = async (courseId: string, lessonId: string) => {
    await fetch(`/api/courses/${courseId}/lessons/${lessonId}/toggle`, { method: 'POST' });
    onRefresh();
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !newLessonTitle.trim()) return;
    await fetch(`/api/courses/${selectedCourse.id}/lessons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        moduleId: selectedCourse.modules[0]?.id,
        title: newLessonTitle.trim(),
        type: newLessonType,
        duration: newLessonDuration,
      }),
    });
    setNewLessonTitle('');
    setShowAddModal(false);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Merger Announcement Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-red-700 via-red-800 to-rose-900 p-5 text-white shadow-md">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <Cloud className="h-3.5 w-3.5" />
              Hạ tầng AWS CloudFront CDN • Đồng bộ sau sáp nhập 15/11/2026
            </div>
            <h2 className="mt-2 text-xl font-bold">
              Cổng Học liệu Thống nhất — Học viện Công nghệ Bưu chính Viễn thông (PTIT)
            </h2>
            <p className="mt-1 text-sm text-red-100">
              Tích hợp đào tạo Hệ Đại học chính quy và Hệ Cao đẳng Thông tin & Truyền thông (sáp nhập từ 15/11/2026) trên cùng cụm Amazon S3 + CloudFront.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {(['all', 'dh', 'cd'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterProgram(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filterProgram === f
                    ? 'bg-white text-red-800 shadow'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {f === 'all' ? 'Tất cả hệ' : f === 'dh' ? 'Hệ Đại học' : 'Hệ Cao đẳng TTTT'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Course List */}
        <div className="space-y-3 lg:col-span-4">
          <h3 className="text-sm font-bold tracking-wider text-slate-500 uppercase">
            Học phần Học kỳ 1 (2026–2027)
          </h3>
          {filteredCourses.map((course) => {
            const isSelected = selectedCourse?.id === course.id;
            return (
              <button
                key={course.id}
                onClick={() => setSelectedId(course.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-red-600 bg-red-50/50 shadow-sm ring-1 ring-red-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-red-100 px-2 py-0.5 font-mono text-xs font-bold text-red-800">
                    {course.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {course.credits} tín chỉ
                  </span>
                </div>
                <h4 className="mt-2 font-bold text-slate-900">{course.title}</h4>
                <p className="mt-1 text-xs text-slate-500">{course.programType}</p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {course.enrolledCount} SV
                  </span>
                  <span className="font-semibold text-red-700">{course.progress}% hoàn thành</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-red-600 transition-all"
                    style={{ width: `${course.progress}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Course Details */}
        {selectedCourse && (
          <div className="space-y-5 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className={`bg-gradient-to-r ${selectedCourse.thumbnailColor} p-6 text-white`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="rounded bg-white/20 px-2.5 py-1 font-mono text-xs font-semibold">
                      {selectedCourse.code} • {selectedCourse.semester}
                    </span>
                    <h3 className="mt-2 text-2xl font-bold">{selectedCourse.title}</h3>
                    <p className="mt-1 text-sm text-white/85">
                      Giảng viên: {selectedCourse.lecturer} • {selectedCourse.programType}
                    </p>
                  </div>
                  {(currentUser.role === 'lecturer' || currentUser.role === 'admin') && (
                    <button
                      onClick={() => setShowAddModal(!showAddModal)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-800 shadow hover:bg-red-50"
                    >
                      <Plus className="h-4 w-4" />
                      Đăng bài giảng lên S3
                    </button>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/90">
                  {selectedCourse.description}
                </p>
              </div>

              {showAddModal && (
                <form
                  onSubmit={handleAddLesson}
                  className="border-b border-slate-200 bg-amber-50/70 p-5"
                >
                  <h4 className="text-sm font-bold text-slate-900">
                    Tải lên học liệu mới (Amazon S3 + Tự động phân phối CloudFront)
                  </h4>
                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={newLessonTitle}
                      onChange={(e) => setNewLessonTitle(e.target.value)}
                      placeholder="Tiêu đề bài giảng / slide..."
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
                    />
                    <select
                      value={newLessonType}
                      onChange={(e) => setNewLessonType(e.target.value as 'video' | 'pdf')}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="video">Video bài giảng (HLS/MP4)</option>
                      <option value="pdf">Tài liệu Slide PDF</option>
                    </select>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <input
                      type="text"
                      value={newLessonDuration}
                      onChange={(e) => setNewLessonDuration(e.target.value)}
                      placeholder="Thời lượng / dung lượng"
                      className="w-48 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(false)}
                        className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-red-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
                      >
                        Lưu lên Amazon S3
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Modules & Lessons */}
              <div className="divide-y divide-slate-100 p-6">
                {selectedCourse.modules.map((mod) => (
                  <div key={mod.id} className="py-4 first:pt-0 last:pb-0">
                    <h4 className="flex items-center gap-2 font-bold text-slate-800">
                      <BookOpen className="h-4 w-4 text-red-700" />
                      {mod.title}
                    </h4>
                    <div className="mt-3 space-y-2">
                      {mod.lessons.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-red-300 hover:bg-white sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => handleToggleLesson(selectedCourse.id, lesson.id)}
                              title="Đánh dấu đã hoàn thành"
                              className="mt-0.5 text-slate-400 hover:text-emerald-600"
                            >
                              {lesson.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              ) : (
                                <Circle className="h-5 w-5" />
                              )}
                            </button>
                            <div>
                              <div className="flex items-center gap-2">
                                {lesson.type === 'video' ? (
                                  <Video className="h-4 w-4 text-red-600" />
                                ) : (
                                  <FileText className="h-4 w-4 text-blue-600" />
                                )}
                                <span className="font-semibold text-slate-900">{lesson.title}</span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                                <span className="rounded bg-slate-200/80 px-1.5 py-0.5">
                                  CDN: {lesson.cdnUrl.replace('https://', '')}
                                </span>
                                <span>• {lesson.duration}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveLessonPreview(lesson)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
                          >
                            {lesson.type === 'video' ? (
                              <>
                                <PlayCircle className="h-3.5 w-3.5" />
                                Xem qua CloudFront
                              </>
                            ) : (
                              <>
                                <ExternalLink className="h-3.5 w-3.5" />
                                Mở tài liệu S3
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated CloudFront / S3 Media Player Preview */}
            {activeLessonPreview && (
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-white shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                      <Award className="h-4 w-4" />
                      Đang truyền tải từ Edge Location (Hà Nội) • Amazon CloudFront Cache HIT (18ms)
                    </div>
                    <h4 className="mt-1 text-lg font-bold">{activeLessonPreview.title}</h4>
                  </div>
                  <button
                    onClick={() => setActiveLessonPreview(null)}
                    className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold hover:bg-white/20"
                  >
                    Đóng trình xem
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-900 p-4 font-mono text-xs text-slate-300 md:grid-cols-2">
                  <div>
                    <span className="text-slate-500">CloudFront URL:</span>
                    <div className="mt-0.5 break-all text-sky-400">
                      {activeLessonPreview.cdnUrl}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Origin Bucket (SSE-KMS AES-256):</span>
                    <div className="mt-0.5 break-all text-amber-300">
                      {activeLessonPreview.s3Key}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
