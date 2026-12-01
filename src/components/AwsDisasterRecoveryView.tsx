import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  DatabaseZap,
  RotateCcw,
  ServerCrash,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { AwsState } from '../types';

interface Props {
  aws: AwsState;
  onRefresh: () => void;
}

export const AwsDisasterRecoveryView: React.FC<Props> = ({ aws, onRefresh }) => {
  const [running, setRunning] = useState(false);

  const triggerDr = async (scenario: 'rds_az_failure' | 'ec2_node_crash' | 'data_corruption') => {
    setRunning(true);
    await fetch('/api/aws/dr/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario }),
    });
    setRunning(false);
    onRefresh();
  };

  const resetDr = async () => {
    setRunning(true);
    await fetch('/api/aws/dr/reset', { method: 'POST' });
    setRunning(false);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-900">
              CÂU 2 — PHẦN 3: QUY TRÌNH KHÔI PHỤC DỊCH VỤ (DISASTER RECOVERY)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Mô phỏng Kịch bản Sự cố, Đánh giá RTO/RPO & Tự động Failover
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chọn một kịch bản sự cố thực tế để kiểm tra quy trình 4 bước: Phát hiện → Đánh giá → Khôi phục ứng dụng/dữ liệu → Kiểm thử đưa PTIT LMS hoạt động trở lại.
            </p>
          </div>
          {aws.drState.activeIncident && (
            <button
              onClick={resetDr}
              disabled={running}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Đưa hạ tầng về trạng thái chuẩn
            </button>
          )}
        </div>

        {/* Scenario Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-xl border border-red-200 bg-red-50/40 p-4">
            <div>
              <div className="flex items-center gap-2 font-bold text-red-900">
                <DatabaseZap className="h-5 w-5 text-red-600" />
                Kịch bản 1: Mất Availability Zone chính
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                AZ <code className="font-mono">ap-southeast-1a</code> mất điện/mạng khiến RDS Primary ngừng phản hồi. Kích hoạt RDS Multi-AZ Failover sang Standby.
              </p>
            </div>
            <button
              disabled={running}
              onClick={() => triggerDr('rds_az_failure')}
              className="mt-4 w-full rounded-lg bg-red-700 py-2 text-xs font-bold text-white hover:bg-red-800"
            >
              Kích hoạt diễn tập Failover RDS
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-amber-200 bg-amber-50/40 p-4">
            <div>
              <div className="flex items-center gap-2 font-bold text-amber-900">
                <ServerCrash className="h-5 w-5 text-amber-600" />
                Kịch bản 2: Sập máy chủ EC2 Node
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Instance ứng dụng lỗi phần cứng/OOM. ALB cô lập node lỗi ngay lập tức và Auto Scaling Group tự động thay thế node mới.
              </p>
            </div>
            <button
              disabled={running}
              onClick={() => triggerDr('ec2_node_crash')}
              className="mt-4 w-full rounded-lg bg-amber-600 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              Kích hoạt diễn tập EC2 Self-Healing
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
            <div>
              <div className="flex items-center gap-2 font-bold text-indigo-900">
                <AlertOctagon className="h-5 w-5 text-indigo-600" />
                Kịch bản 3: Lỗi ghi đè dữ liệu điểm
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Sự cố thao tác sai làm hỏng bảng điểm học phần. Thực hiện Point-in-Time Recovery (PITR) trên Amazon RDS & S3 Versioning.
              </p>
            </div>
            <button
              disabled={running}
              onClick={() => triggerDr('data_corruption')}
              className="mt-4 w-full rounded-lg bg-indigo-700 py-2 text-xs font-bold text-white hover:bg-indigo-800"
            >
              Kích hoạt diễn tập Khôi phục PITR
            </button>
          </div>
        </div>
      </div>

      {/* Live DR Execution Result & RTO/RPO */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Clock className="h-5 w-5 text-red-700" />
              Mục tiêu & Kết quả RTO / RPO
            </h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs font-semibold text-slate-500">
                  RTO (Recovery Time Objective — Thời gian khôi phục)
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-extrabold text-emerald-700">
                    {aws.drState.measuredRtoSeconds !== null
                      ? `${aws.drState.measuredRtoSeconds} giây`
                      : `≤ ${aws.drState.targetRtoSeconds} giây`}
                  </span>
                  <span className="text-xs text-slate-500">
                    Mục tiêu: ≤ {aws.drState.targetRtoSeconds}s
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs font-semibold text-slate-500">
                  RPO (Recovery Point Objective — Mất mát dữ liệu tối đa)
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="font-mono text-2xl font-extrabold text-indigo-700">
                    {aws.drState.measuredRpoSeconds !== null
                      ? `${aws.drState.measuredRpoSeconds} giây`
                      : `${aws.drState.targetRpoSeconds} giây`}
                  </span>
                  <span className="text-xs text-slate-500">Multi-AZ Sync</span>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                <div className="flex items-center gap-1.5 font-bold">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Trạng thái Amazon RDS hiện tại:
                </div>
                <div className="mt-1 font-mono">{aws.rds.status}</div>
                <div className="mt-0.5 font-mono text-[11px] text-emerald-700">
                  Primary: {aws.rds.primaryAz} | Standby: {aws.rds.standbyAz}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-bold text-slate-900">
              <Wrench className="h-5 w-5 text-red-700" />
              Nhật ký Quy trình Khôi phục Dịch vụ (4 Bước chuẩn)
            </h3>

            {aws.drState.timeline.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-12 text-center">
                <ShieldCheck className="h-10 w-10 text-emerald-600" />
                <p className="mt-3 font-bold text-slate-800">
                  Hệ thống quản lý học tập của PTIT đang vận hành bình thường (100% Healthy)
                </p>
                <p className="mt-1 max-w-md text-xs text-slate-500">
                  Nhấn vào một trong 3 nút diễn tập sự cố phía trên để xem hệ thống tự động phát hiện, chuyển đổi dự phòng và xác minh khôi phục theo thời gian thực.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {aws.drState.timeline.map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                      {item.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-slate-900">{item.title}</h4>
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-700">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
