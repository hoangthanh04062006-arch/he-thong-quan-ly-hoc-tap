import React, { useState } from 'react';
import {
  Database,
  KeyRound,
  Lock,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AwsState } from '../types';

interface Props {
  aws: AwsState;
  onRefresh: () => void;
}

const rbacMatrix = [
  {
    role: 'Sinh viên Hệ Đại học PTIT',
    group: 'ptit-students-undergrad',
    courses: 'Xem & Học',
    s3Upload: 'Chỉ thư mục bài nộp cá nhân',
    rdsAccess: 'Không trực tiếp (qua API)',
    awsConsole: 'Từ chối (Deny)',
  },
  {
    role: 'Sinh viên Hệ CĐ TTTT (Sáp nhập 15/11/2026)',
    group: 'ptit-students-college-vci',
    courses: 'Xem & Học (Học phần CĐ & Chung)',
    s3Upload: 'Chỉ thư mục bài nộp cá nhân',
    rdsAccess: 'Không trực tiếp (qua API)',
    awsConsole: 'Từ chối (Deny)',
  },
  {
    role: 'Giảng viên PTIT',
    group: 'ptit-lecturers',
    courses: 'Tạo bài giảng, chấm điểm',
    s3Upload: 'Bucket học liệu lớp phụ trách',
    rdsAccess: 'Đọc/Ghi điểm qua API xác thực',
    awsConsole: 'Từ chối (Deny)',
  },
  {
    role: 'Quản trị Hạ tầng AWS (CloudOps)',
    group: 'ptit-cloud-admins (MFA bắt buộc)',
    courses: 'Toàn quyền quản trị',
    s3Upload: 'Quản lý Bucket, KMS & CRR',
    rdsAccess: 'Quản trị Snapshot, PITR, Multi-AZ',
    awsConsole: 'IAM Role tạm thời (STS)',
  },
];

export const AwsBackupSecurityView: React.FC<Props> = ({ aws, onRefresh }) => {
  const [creatingSnap, setCreatingSnap] = useState(false);

  const handleCreateSnapshot = async () => {
    setCreatingSnap(true);
    await fetch('/api/aws/backups/snapshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: 'Amazon RDS (ptit-lms-prod Multi-AZ)' }),
    });
    setCreatingSnap(false);
    onRefresh();
  };

  const handleSimulateAttack = async (attackType: 'sqli' | 'xss' | 'bruteforce') => {
    await fetch('/api/aws/security/simulate-attack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attackType }),
    });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* Backup Policy & Snapshots */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
              CÂU 2 — PHẦN 1: SAO LƯU & BẢO MẬT DỮ LIỆU, DỊCH VỤ (CLO2)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Chính sách Sao lưu 3-2-1, Mã hóa KMS & Nhật ký Bảo mật WAF
            </h2>
          </div>
          <button
            onClick={handleCreateSnapshot}
            disabled={creatingSnap}
            className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-red-800 disabled:opacity-60"
          >
            <PlusCircle className="h-4 w-4" />
            {creatingSnap ? 'Đang tạo RDS Snapshot...' : 'Tạo RDS Snapshot ngay'}
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Mã bản sao lưu</th>
                <th className="py-2.5 pr-4">Tài nguyên AWS</th>
                <th className="py-2.5 pr-4">Loại & Sao chép</th>
                <th className="py-2.5 pr-4">Mã hóa</th>
                <th className="py-2.5 pr-4">Dung lượng</th>
                <th className="py-2.5">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aws.backups.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-slate-800">{b.id}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <Database className="h-4 w-4 text-indigo-600" />
                      {b.resource}
                    </div>
                    <div className="text-xs text-slate-400">{b.createdAt}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">
                    <div>{b.type}</div>
                    <div className="font-mono text-[11px] text-slate-500">{b.region}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-mono text-xs text-emerald-800">
                      <Lock className="h-3 w-3" />
                      {b.encrypted}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">{b.sizeGb} GB</td>
                  <td className="py-3">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Users className="h-5 w-5 text-red-700" />
          Ma trận Phân quyền Truy cập (Amazon Cognito + IAM Least Privilege)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <th className="py-2.5 pr-4">Vai trò người dùng</th>
                <th className="py-2.5 pr-4">Cognito Group</th>
                <th className="py-2.5 pr-4">Quyền Học tập</th>
                <th className="py-2.5 pr-4">Quyền Amazon S3</th>
                <th className="py-2.5">AWS Console / IAM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rbacMatrix.map((row) => (
                <tr key={row.group}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{row.role}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-purple-700">{row.group}</td>
                  <td className="py-3 pr-4 text-slate-700">{row.courses}</td>
                  <td className="py-3 pr-4 text-slate-700">{row.s3Upload}</td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                      <KeyRound className="h-3 w-3" />
                      {row.awsConsole}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AWS WAF Security Log + Live Attack Simulator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Nhật ký Bảo vệ Ứng dụng (AWS WAF & AWS Shield)
            </h3>
            <p className="text-xs text-slate-500">
              Thử nghiệm kích hoạt mẫu tấn công để kiểm chứng khả năng chặn tự động của AWS WAF:
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSimulateAttack('sqli')}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
            >
              + Giả lập SQLi
            </button>
            <button
              onClick={() => handleSimulateAttack('xss')}
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              + Giả lập XSS
            </button>
            <button
              onClick={() => handleSimulateAttack('bruteforce')}
              className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
            >
              + Giả lập Brute-Force
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {aws.securityLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{log.attackType}</span>
                    <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                      IP: {log.sourceIp}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">
                    Rule: {log.rule} • {log.timestamp}
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-red-100 px-3 py-1 font-mono text-xs font-extrabold text-red-800">
                {log.action}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
