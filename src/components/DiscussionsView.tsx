import React, { useState } from 'react';
import { MessageSquare, Send, Shield } from 'lucide-react';
import { Discussion, User } from '../types';

interface Props {
  discussions: Discussion[];
  currentUser: User;
  onRefresh: () => void;
}

export const DiscussionsView: React.FC<Props> = ({ discussions, currentUser, onRefresh }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [courseId, setCourseId] = useState('INT1416');

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await fetch('/api/discussions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId,
        authorName: `${currentUser.name} (${currentUser.code})`,
        authorRole: currentUser.roleLabel,
        title: title.trim(),
        content: content.trim(),
      }),
    });
    setTitle('');
    setContent('');
    onRefresh();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <h2 className="text-xl font-bold text-slate-900">
          Diễn đàn Học thuật & Thông báo Thống nhất PTIT
        </h2>
        {discussions.map((post) => (
          <div
            key={post.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-red-100 px-2 py-0.5 font-mono text-xs font-bold text-red-800">
                  {post.courseId}
                </span>
                <span className="font-semibold text-slate-900">{post.authorName}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                  {post.authorRole}
                </span>
              </div>
              <span className="text-xs text-slate-400">{post.createdAt}</span>
            </div>
            <h3 className="mt-2.5 text-base font-bold text-slate-900">{post.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{post.content}</p>
          </div>
        ))}
      </div>

      <div className="lg:col-span-4">
        <form
          onSubmit={handlePost}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h3 className="flex items-center gap-2 font-bold text-slate-900">
            <MessageSquare className="h-5 w-5 text-red-700" />
            Đặt câu hỏi / Đăng thông báo
          </h3>
          <div className="mt-4 space-y-3">
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="INT1416">INT1416 — Điện toán Đám mây & AWS</option>
              <option value="CDTT204">CDTT204 — Quản trị Hệ thống (CĐ TTTT)</option>
              <option value="INT1332">INT1332 — Lập trình Web Cloud-Native</option>
              <option value="INT1450">INT1450 — An toàn Thông tin Đám mây</option>
            </select>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề thảo luận..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nội dung câu hỏi hoặc thông báo..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              Đầu vào được lọc chống XSS/SQLi bởi AWS WAF
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
            >
              <Send className="h-4 w-4" />
              Đăng bài viết
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
