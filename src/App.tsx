import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  ClipboardCheck,
  Cloud,
  FileUp,
  GraduationCap,
  Layers,
  Menu,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { Assignment, AwsState, Course, Discussion, Quiz, User } from './types';
import { CoursesView } from './components/CoursesView';
import { AssignmentsView } from './components/AssignmentsView';
import { QuizzesView } from './components/QuizzesView';
import { DiscussionsView } from './components/DiscussionsView';
import { AwsArchitectureView } from './components/AwsArchitectureView';
import { AwsTrafficScalingView } from './components/AwsTrafficScalingView';
import { AwsBackupSecurityView } from './components/AwsBackupSecurityView';
import { AwsDisasterRecoveryView } from './components/AwsDisasterRecoveryView';

type TabKey =
  | 'courses'
  | 'assignments'
  | 'quizzes'
  | 'discussions'
  | 'aws-arch'
  | 'aws-traffic'
  | 'aws-backup'
  | 'aws-dr';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('courses');
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('sv-dh-01');
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [aws, setAws] = useState<AwsState | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchAll = async () => {
    const [uRes, cRes, aRes, qRes, dRes, awsRes] = await Promise.all([
      fetch('/api/users'),
      fetch('/api/courses'),
      fetch('/api/assignments'),
      fetch('/api/quizzes'),
      fetch('/api/discussions'),
      fetch('/api/aws/state'),
    ]);
    setUsers(await uRes.json());
    setCourses(await cRes.json());
    setAssignments(await aRes.json());
    setQuizzes(await qRes.json());
    setDiscussions(await dRes.json());
    setAws(await awsRes.json());
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  const lmsNav: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: 'courses', label: 'Học phần & Bài giảng', icon: BookOpen },
    { key: 'assignments', label: 'Bài tập & Nộp bài (S3)', icon: FileUp },
    { key: 'quizzes', label: 'Kiểm tra trực tuyến', icon: ClipboardCheck },
    { key: 'discussions', label: 'Diễn đàn & Thông báo', icon: MessageSquare },
  ];

  const awsNav: { key: TabKey; label: string; badge: string; icon: React.ElementType }[] = [
    { key: 'aws-arch', label: 'Kiến trúc AWS', badge: 'Ch.2', icon: Layers },
    { key: 'aws-traffic', label: 'Điều phối & Auto Scaling', badge: 'C2.P2', icon: Activity },
    { key: 'aws-backup', label: 'Sao lưu & Bảo mật', badge: 'C2.P1', icon: ShieldCheck },
    { key: 'aws-dr', label: 'Khôi phục Sự cố (DR)', badge: 'C2.P3', icon: Wrench },
  ];

  if (!currentUser || !aws) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-red-700 border-t-transparent" />
          <p className="mt-3 text-sm font-semibold text-slate-600">
            Đang kết nối Hệ thống quản lý học tập của PTIT trên AWS (ap-southeast-1)...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100/80 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="ptit-red-gradient flex items-center justify-between px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 font-extrabold shadow-inner">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-sm leading-tight font-extrabold tracking-tight">
                Hệ thống quản lý học tập của PTIT
              </div>
              <div className="text-[11px] text-red-100">Powered by AWS Cloud</div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
          <div>
            <div className="px-2.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Cổng Học tập PTIT
            </div>
            <nav className="mt-2 space-y-1">
              {lmsNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setActiveTab(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-red-700 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <div className="px-2.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Vận hành Hạ tầng AWS
            </div>
            <nav className="mt-2 space-y-1">
              {awsNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setActiveTab(item.key);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* AWS Live Mini Status */}
        <div className="border-t border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Cloud className="h-4 w-4 text-emerald-600" />
              ap-southeast-1
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Healthy
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-slate-500">
            <span>EC2: {aws.autoScaling.nodes.length} nodes</span>
            <span>RDS: Multi-AZ</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="text-sm font-bold text-slate-900">
                Hệ thống quản lý học tập của PTIT
              </div>
              <div className="text-xs text-slate-500">
                Học viện Công nghệ Bưu chính Viễn thông • Tích hợp Hệ Cao đẳng TTTT (từ 15/11/2026)
              </div>
            </div>
          </div>

          {/* Cognito Role Switcher */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600 sm:flex">
              <UserCheck className="h-3.5 w-3.5 text-red-700" />
              <span>Amazon Cognito SSO:</span>
            </div>
            <select
              value={currentUserId}
              onChange={(e) => setCurrentUserId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm focus:border-red-600 focus:outline-none"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.roleLabel} ({u.code})
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Active User Context Bar */}
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Đang đăng nhập: <strong className="text-slate-900">{currentUser.name}</strong> ({currentUser.program} • {currentUser.campus})
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              IAM Role: {currentUser.iamRole.split('/').pop()}
            </span>
          </div>
        </div>

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">
          {activeTab === 'courses' && (
            <CoursesView courses={courses} currentUser={currentUser} onRefresh={fetchAll} />
          )}
          {activeTab === 'assignments' && (
            <AssignmentsView
              assignments={assignments}
              currentUser={currentUser}
              onRefresh={fetchAll}
            />
          )}
          {activeTab === 'quizzes' && (
            <QuizzesView quizzes={quizzes} currentUser={currentUser} onRefresh={fetchAll} />
          )}
          {activeTab === 'discussions' && (
            <DiscussionsView
              discussions={discussions}
              currentUser={currentUser}
              onRefresh={fetchAll}
            />
          )}
          {activeTab === 'aws-arch' && <AwsArchitectureView aws={aws} />}
          {activeTab === 'aws-traffic' && (
            <AwsTrafficScalingView aws={aws} onRefresh={fetchAll} />
          )}
          {activeTab === 'aws-backup' && (
            <AwsBackupSecurityView aws={aws} onRefresh={fetchAll} />
          )}
          {activeTab === 'aws-dr' && (
            <AwsDisasterRecoveryView aws={aws} onRefresh={fetchAll} />
          )}
        </main>
      </div>
    </div>
  );
}
