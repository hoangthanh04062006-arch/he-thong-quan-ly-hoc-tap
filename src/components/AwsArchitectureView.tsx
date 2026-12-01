import React, { useState } from 'react';
import {
  Cloud,
  Database,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  Server,
  Shield,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AwsState } from '../types';

interface Props {
  aws: AwsState;
}

const awsServices = [
  {
    id: 'cloudfront-waf',
    name: 'Amazon CloudFront + AWS WAF & Shield',
    layer: 'Tầng Biên mạng (Edge & Security)',
    icon: Globe,
    color: 'text-sky-600 bg-sky-50 border-sky-200',
    role: 'Phân phối nội dung tĩnh/video bài giảng tới sinh viên PTIT (Hà Nội, TP.HCM, cơ sở CĐ TTTT) với độ trễ < 25ms và lọc tấn công SQLi/XSS/DDoS.',
    pros: [
      'Giảm tới 85–95% tải truy vấn tĩnh trực tiếp về cụm máy chủ gốc (Origin).',
      'Tích hợp sẵn TLS 1.3 và AWS Shield Standard chống DDoS tầng L3/L4 miễn phí.',
    ],
    cons: [
      'Chi phí băng thông Data Transfer Out tăng khi lượng video bài giảng lớn nếu không tối ưu cache TTL.',
      'Cần cấu hình Invalidation khi cập nhật tài liệu trùng tên file.',
    ],
  },
  {
    id: 'alb-asg',
    name: 'Application Load Balancer + EC2 Auto Scaling Group',
    layer: 'Tầng Ứng dụng (Multi-AZ Private Subnets)',
    icon: Server,
    color: 'text-amber-600 bg-amber-50 border-amber-200',
    role: 'Cân bằng tải HTTP/HTTPS (Layer 7) và tự động co giãn số lượng máy chủ EC2 (2 → 8 nodes) trong mùa thi và đăng ký tín chỉ sau sáp nhập.',
    pros: [
      'Đáp ứng đột biến lưu lượng gấp 5–10 lần mà không cần đầu tư phần cứng cố định.',
      'Tự động loại bỏ node lỗi qua Health Check (/api/health) và thay thế tức thì.',
    ],
    cons: [
      'Đòi hỏi kiến trúc ứng dụng Stateless (phiên đăng nhập phải tách sang Redis/Cognito).',
      'Thời gian khởi động máy chủ EC2 mới (Warm-up) mất khoảng 30–60 giây.',
    ],
  },
  {
    id: 'rds-multiaz',
    name: 'Amazon RDS PostgreSQL (Multi-AZ)',
    layer: 'Tầng Dữ liệu quan hệ (Isolated DB Subnets)',
    icon: Database,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
    role: 'Lưu trữ hồ sơ sinh viên Đại học & Cao đẳng TTTT, điểm số, lịch sử bài thi và học phần với sao chép đồng bộ sang Standby AZ.',
    pros: [
      'Đảm bảo RPO = 0 giây và tự động Failover trong ~40–60 giây khi AZ chính gặp sự cố.',
      'Tự động sao lưu hằng ngày (Automated Backups) & hỗ trợ Point-in-Time Recovery (PITR).',
    ],
    cons: [
      'Chi phí gần gấp đôi so với Single-AZ do duy trì thực thể Standby dự phòng nóng.',
      'Standby instance không phục vụ truy vấn đọc (cần Read Replica riêng nếu muốn scale đọc).',
    ],
  },
  {
    id: 's3-kms',
    name: 'Amazon S3 + AWS KMS (SSE-KMS)',
    layer: 'Tầng Lưu trữ Đối tượng & Mã hóa',
    icon: HardDrive,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    role: 'Lưu trữ không giới hạn video bài giảng, slide PDF, tệp bài tập sinh viên với độ bền 99.999999999% (11 số 9), Versioning và mã hóa AES-256.',
    pros: [
      'Độ bền cực cao, hỗ trợ S3 Lifecycle chuyển học liệu cũ sang Glacier để tiết kiệm 70% chi phí.',
      'Tích hợp Cross-Region Replication (CRR) sang Sydney (ap-southeast-2) phòng thảm họa vùng.',
    ],
    cons: [
      'Không phù hợp làm hệ thống tệp POSIX cho ứng dụng đòi hỏi ghi sửa ngẫu nhiên liên tục.',
      'Phát sinh phí yêu cầu API (PUT/GET) và phí gọi khóa KMS nếu không bật S3 Bucket Keys.',
    ],
  },
  {
    id: 'cognito-iam',
    name: 'Amazon Cognito + AWS IAM',
    layer: 'Tầng Định danh & Phân quyền (RBAC)',
    icon: KeyRound,
    color: 'text-purple-600 bg-purple-50 border-purple-200',
    role: 'Quản lý đăng nhập tập trung SSO/MFA cho hơn 25.000 sinh viên PTIT (gồm cả sinh viên CĐ TTTT sau sáp nhập 15/11/2026) và phân quyền tối thiểu IAM.',
    pros: [
      'Tách biệt hoàn toàn quản lý mật khẩu, hỗ trợ MFA và phân nhóm (Student, Lecturer, Admin).',
      'Miễn phí tới 50.000 người dùng hoạt động hàng tháng (MAU) theo chính sách AWS.',
    ],
    cons: [
      'Tùy biến giao diện đăng nhập Hosted UI còn hạn chế nếu không tự xây Frontend riêng.',
      'Cần thiết kế kỹ ánh xạ Claim/Group để đồng bộ mã sinh viên cũ của trường CĐ TTTT.',
    ],
  },
  {
    id: 'cloudwatch-redis',
    name: 'Amazon CloudWatch + ElastiCache (Redis)',
    layer: 'Tầng Giám sát & Bộ nhớ đệm',
    icon: Activity,
    color: 'text-rose-600 bg-rose-50 border-rose-200',
    role: 'Lưu phiên đăng nhập JWT/bài thi đang làm dở trong RAM (< 2ms) và giám sát tập trung CPU, Latency, Log để kích hoạt Auto Scaling & cảnh báo sự cố.',
    pros: [
      'Giảm áp lực đọc/ghi xuống Amazon RDS tới 60–75% trong khung giờ cao điểm thi trực tuyến.',
      'CloudWatch Alarm liên kết trực tiếp với SNS (Email/SMS) và Auto Scaling Policy.',
    ],
    cons: [
      'Dữ liệu trong Redis là bộ nhớ khả biến (in-memory), cần cấu hình Multi-AZ & Persistence.',
      'Chi phí lưu trữ log CloudWatch tăng nhanh nếu không đặt chính sách Retention (30–90 ngày).',
    ],
  },
];

export const AwsArchitectureView: React.FC<Props> = ({ aws }) => {
  const [selectedService, setSelectedService] = useState(awsServices[0]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
              CHƯƠNG 2 — KIẾN TRÚC HỆ THỐNG QUẢN LÝ HỌC TẬP CỦA PTIT TRÊN AWS (CLO1)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Mô hình Kiến trúc Multi-AZ Độ sẵn sàng cao (High Availability)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Region: <strong className="font-mono text-slate-800">{aws.region}</strong> • VPC:{' '}
              <strong className="font-mono text-slate-800">{aws.vpcId}</strong> • Hợp nhất sinh viên Đại học PTIT & Hệ Cao đẳng TTTT (từ 15/11/2026)
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
            <Cloud className="h-4 w-4 text-emerald-600" />
            SLA Mục tiêu: 99.95%
          </div>
        </div>

        {/* Visual Architecture Diagram */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-950 p-5 text-white">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono font-semibold text-amber-400">
              AWS CLOUD — Region ap-southeast-1 (Singapore)
            </span>
            <span>Nhấp vào từng dịch vụ bên dưới để xem Ưu & Nhược điểm</span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Edge Layer */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-sky-500/40 bg-sky-950/40 p-4 lg:col-span-3">
              <div className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                1. Biên mạng & Bảo mật
              </div>
              <div className="space-y-2.5">
                <div className="rounded-lg border border-sky-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">Amazon Route 53</div>
                  <div className="text-slate-400">lms.ptit.edu.vn (DNS Failover)</div>
                </div>
                <div className="rounded-lg border border-sky-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">AWS WAF + Shield</div>
                  <div className="text-slate-400">Chặn SQLi, XSS, DDoS L7</div>
                </div>
                <div className="rounded-lg border border-sky-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">Amazon CloudFront</div>
                  <div className="text-emerald-400">
                    Cache Hit: {aws.cloudfront.cacheHitRate}% • TLS 1.3
                  </div>
                </div>
                <div className="rounded-lg border border-purple-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">Amazon Cognito (SSO)</div>
                  <div className="text-slate-400">ĐH PTIT + CĐ TTTT (25.000+ SV)</div>
                </div>
              </div>
            </div>

            {/* VPC Multi-AZ */}
            <div className="rounded-xl border border-amber-500/40 bg-slate-900/80 p-4 lg:col-span-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                  2. VPC Multi-AZ ({aws.vpcId})
                </span>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                  Public + Private + DB Subnets
                </span>
              </div>

              {/* ALB */}
              <div className="mt-3 rounded-lg border border-amber-400/40 bg-amber-950/40 p-2.5 text-center text-xs">
                <span className="font-bold text-amber-200">
                  Application Load Balancer (ALB — Public Subnets)
                </span>
                <span className="ml-2 text-slate-300">
                  • Health Check /api/health • {aws.autoScaling.nodes.length} Active Targets
                </span>
              </div>

              {/* 2 Availability Zones */}
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {['ap-southeast-1a', 'ap-southeast-1b'].map((az) => {
                  const azNodes = aws.autoScaling.nodes.filter((n) => n.az === az);
                  const isPrimaryRds = aws.rds.primaryAz === az;
                  return (
                    <div
                      key={az}
                      className="rounded-lg border border-slate-700 bg-slate-950/90 p-3"
                    >
                      <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                        <span>{az}</span>
                        <span className="text-emerald-400">{azNodes.length} EC2</span>
                      </div>
                      <div className="mt-2 space-y-1.5">
                        <div className="rounded bg-slate-800 px-2.5 py-1.5 text-xs">
                          <div className="font-semibold text-white">EC2 Auto Scaling Group</div>
                          <div className="text-[11px] text-slate-400">
                            {azNodes.map((n) => n.id).join(', ') || 'Standby'}
                          </div>
                        </div>
                        <div className="rounded bg-rose-950/50 px-2.5 py-1.5 text-xs">
                          <div className="font-semibold text-rose-200">ElastiCache Redis</div>
                          <div className="text-[11px] text-slate-400">
                            {az === 'ap-southeast-1a' ? 'Primary Cache' : 'Replica Cache'}
                          </div>
                        </div>
                        <div
                          className={`rounded px-2.5 py-1.5 text-xs ${
                            isPrimaryRds
                              ? 'border border-indigo-400/50 bg-indigo-950/70'
                              : 'bg-indigo-950/30'
                          }`}
                        >
                          <div className="font-semibold text-indigo-200">
                            RDS PostgreSQL {isPrimaryRds ? '(Primary)' : '(Standby Sync)'}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Multi-AZ • RPO = 0s
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Storage & Ops */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 lg:col-span-3">
              <div className="text-xs font-bold tracking-wider text-emerald-300 uppercase">
                3. Lưu trữ, Sao lưu & Giám sát
              </div>
              <div className="space-y-2.5">
                <div className="rounded-lg border border-emerald-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">Amazon S3 (Versioning)</div>
                  <div className="text-slate-400">Học liệu, Video, Bài nộp SV</div>
                </div>
                <div className="rounded-lg border border-emerald-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">AWS KMS & Secrets</div>
                  <div className="text-slate-400">Mã hóa AES-256 toàn phần</div>
                </div>
                <div className="rounded-lg border border-emerald-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">Cross-Region Backup</div>
                  <div className="text-slate-400">CRR → ap-southeast-2 (Sydney)</div>
                </div>
                <div className="rounded-lg border border-rose-400/30 bg-slate-900/90 p-2.5 text-xs">
                  <div className="font-bold text-white">CloudWatch & CloudTrail</div>
                  <div className="text-slate-400">Alarm Auto Scaling & Audit</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Pros & Cons Table (CLO1) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          <h3 className="flex items-center gap-2 text-sm font-bold tracking-wider text-slate-600 uppercase">
            <Layers className="h-4 w-4 text-red-700" />
            Danh mục dịch vụ AWS lựa chọn (CLO1)
          </h3>
          {awsServices.map((svc) => {
            const Icon = svc.icon;
            const active = selectedService.id === svc.id;
            return (
              <button
                key={svc.id}
                onClick={() => setSelectedService(svc)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-red-600 bg-red-50/70 shadow-sm ring-1 ring-red-600'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className={`rounded-lg border p-2 ${svc.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">{svc.name}</div>
                  <div className="text-xs text-slate-500">{svc.layer}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`rounded-xl border p-3 ${selectedService.color}`}>
                <selectedService.icon className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-red-700 uppercase">
                  {selectedService.layer}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{selectedService.name}</h3>
              </div>
            </div>

            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
              <strong>Vai trò trong PTIT LMS:</strong> {selectedService.role}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <h4 className="flex items-center gap-1.5 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Ưu điểm nổi bật
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-emerald-950">
                  {selectedService.pros.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <h4 className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Nhược điểm & Lưu ý vận hành
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-amber-950">
                  {selectedService.cons.map((c, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <Shield className="h-4 w-4 shrink-0 text-red-700" />
              <span>
                Phù hợp yêu cầu mở rộng quy mô người dùng sau sáp nhập Trường Cao đẳng Thông tin & Truyền thông vào PTIT (15/11/2026).
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
