import React, { useState } from 'react';
import {
  Activity,
  Cpu,
  Flame,
  Gauge,
  Globe,
  Server,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AwsState } from '../types';

interface Props {
  aws: AwsState;
  onRefresh: () => void;
}

export const AwsTrafficScalingView: React.FC<Props> = ({ aws, onRefresh }) => {
  const [loadingMode, setLoadingMode] = useState<string | null>(null);

  const switchMode = async (mode: 'normal' | 'registration_peak' | 'ddos_attack') => {
    setLoadingMode(mode);
    await fetch('/api/aws/traffic-mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode }),
    });
    setLoadingMode(null);
    onRefresh();
  };

  const latest = aws.metricsHistory[aws.metricsHistory.length - 1] || {
    rps: 280,
    cpu: 26,
    latencyMs: 42,
    instances: 2,
    cdnHit: 95,
  };

  return (
    <div className="space-y-6">
      {/* Header + Traffic Mode Simulator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              CÂU 2 — PHẦN 2: KỸ THUẬT ĐIỀU PHỐI LƯU LƯỢNG & AUTO SCALING (CLO2)
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Cân bằng tải ALB, Phân phối CloudFront & Tự động Mở rộng EC2
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chuyển đổi kịch bản lưu lượng bên dưới để kiểm thử cơ chế Target Tracking Auto Scaling (Ngưỡng CPU &gt; {aws.autoScaling.targetCpu}%).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              disabled={loadingMode !== null}
              onClick={() => switchMode('normal')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                aws.trafficMode === 'normal'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Activity className="h-4 w-4" />
              Ngày thường (~850 SV)
            </button>
            <button
              disabled={loadingMode !== null}
              onClick={() => switchMode('registration_peak')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                aws.trafficMode === 'registration_peak'
                  ? 'bg-red-700 text-white shadow'
                  : 'border border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
              }`}
            >
              <Flame className="h-4 w-4" />
              Cao điểm ĐK Tín chỉ / Thi (~6.400 SV)
            </button>
            <button
              disabled={loadingMode !== null}
              onClick={() => switchMode('ddos_attack')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                aws.trafficMode === 'ddos_attack'
                  ? 'bg-slate-900 text-white shadow'
                  : 'border border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
              }`}
            >
              <ShieldAlert className="h-4 w-4" />
              Giả lập DDoS L7 (WAF)
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Lưu lượng ALB (RPS)</span>
              <TrendingUp className="h-4 w-4 text-red-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
              {latest.rps.toLocaleString()} <span className="text-xs font-medium text-slate-500">req/s</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>EC2 Auto Scaling Group</span>
              <Server className="h-4 w-4 text-amber-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
              {aws.autoScaling.nodes.length}{' '}
              <span className="text-xs font-medium text-slate-500">
                / {aws.autoScaling.maxInstances} nodes
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>CPU Trung bình / Độ trễ</span>
              <Cpu className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-slate-900">
              {latest.cpu}%{' '}
              <span className="text-xs font-medium text-emerald-700">• {latest.latencyMs} ms</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>CloudFront Cache Hit</span>
              <Globe className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-sky-700">
              {aws.cloudfront.cacheHitRate}%
            </div>
          </div>
        </div>
      </div>

      {/* Live Metrics Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h3 className="flex items-center gap-2 font-bold text-slate-900">
            <Gauge className="h-5 w-5 text-red-700" />
            Biểu đồ CloudWatch: Lưu lượng (RPS) & CPU (%) theo thời gian
          </h3>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={aws.metricsHistory}>
                <defs>
                  <linearGradient id="rpsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#b91c1c" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#b91c1c" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="rps"
                  name="Requests/sec"
                  stroke="#b91c1c"
                  fill="url(#rpsGrad)"
                  strokeWidth={2.5}
                />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="cpu"
                  name="CPU (%)"
                  stroke="#0284c7"
                  fill="url(#cpuGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* EC2 Cluster Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Cụm EC2 trong Target Group (ALB)</h3>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
              {aws.autoScaling.instanceType.split(' ')[0]}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Phân bổ đều qua 2 Availability Zones (ap-southeast-1a & 1b) bằng thuật toán Least Outstanding Requests.
          </p>
          <div className="mt-4 space-y-2.5">
            {aws.autoScaling.nodes.map((node) => (
              <div
                key={node.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="font-mono text-xs font-bold text-slate-900">{node.id}</span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                      {node.az}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-emerald-700">{node.status}</div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="font-bold text-slate-800">CPU {node.cpu}%</div>
                  <div className="text-slate-500">{node.rps} req/s</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
