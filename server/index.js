import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  initialUsers,
  initialCourses,
  initialAssignments,
  initialQuizzes,
  initialDiscussions,
  initialAwsState,
} from './data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, 'uploads');
const dbFile = path.join(__dirname, 'db.json');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

function loadDb() {
  if (fs.existsSync(dbFile)) {
    try {
      return JSON.parse(fs.readFileSync(dbFile, 'utf-8'));
    } catch {
      // fallback to initial seed
    }
  }
  const seed = {
    users: initialUsers,
    courses: initialCourses,
    assignments: initialAssignments,
    quizzes: initialQuizzes,
    discussions: initialDiscussions,
    aws: initialAwsState,
  };
  fs.writeFileSync(dbFile, JSON.stringify(seed, null, 2), 'utf-8');
  return seed;
}

let db = loadDb();

function saveDb() {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf-8');
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}_${safeName}`);
  },
});
const upload = multer({ storage });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

// Health check endpoint for AWS ALB Target Group
app.get('/api/health', (_req, res) => {
  res.json({
    status: db.aws.drState.phase === 'detecting' ? 'DEGRADED' : 'HEALTHY',
    region: db.aws.region,
    activeInstances: db.aws.autoScaling.nodes.filter((n) => n.status === 'Healthy').length,
    rdsStatus: db.aws.rds.status,
    timestamp: new Date().toISOString(),
  });
});

// Users & RBAC
app.get('/api/users', (_req, res) => {
  res.json(db.users);
});

// Courses
app.get('/api/courses', (_req, res) => {
  res.json(db.courses);
});

app.post('/api/courses/:courseId/lessons', (req, res) => {
  const { courseId } = req.params;
  const { moduleId, title, type, duration } = req.body;
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) return res.status(404).json({ error: 'Không tìm thấy học phần' });
  const mod = course.modules.find((m) => m.id === moduleId) || course.modules[0];
  const slug = (title || 'tai-lieu').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const newLesson = {
    id: `l-${Date.now()}`,
    title,
    type: type || 'pdf',
    duration: duration || '1.5 MB',
    cdnUrl: `https://d2ptitlms99.cloudfront.net/${courseId.toLowerCase()}/${slug}.${type === 'video' ? 'm3u8' : 'pdf'}`,
    s3Key: `s3://ptit-lms-materials-ap-southeast-1/${courseId.toLowerCase()}/${slug}.${type === 'video' ? 'mp4' : 'pdf'}`,
    completed: false,
  };
  mod.lessons.push(newLesson);
  saveDb();
  res.status(201).json(newLesson);
});

app.post('/api/courses/:courseId/lessons/:lessonId/toggle', (req, res) => {
  const { courseId, lessonId } = req.params;
  const course = db.courses.find((c) => c.id === courseId);
  if (!course) return res.status(404).json({ error: 'Course not found' });
  let total = 0;
  let done = 0;
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.id === lessonId) {
        lesson.completed = !lesson.completed;
      }
      total += 1;
      if (lesson.completed) done += 1;
    }
  }
  course.progress = total > 0 ? Math.round((done / total) * 100) : 0;
  saveDb();
  res.json(course);
});

// Assignments & S3-simulated submissions
app.get('/api/assignments', (_req, res) => {
  res.json(db.assignments);
});

app.post('/api/assignments/:id/submit', upload.single('file'), (req, res) => {
  const assignment = db.assignments.find((a) => a.id === req.params.id);
  if (!assignment) return res.status(404).json({ error: 'Không tìm thấy bài tập' });

  const { studentId, studentCode, studentName, note } = req.body;
  const file = req.file;
  const fileName = file ? file.originalname : req.body.fileName || `${studentCode}_BaiNop.pdf`;
  const fileSize = file ? `${(file.size / 1024).toFixed(1)} KB` : '1.2 MB';
  const versionId = `vId-${Math.random().toString(16).slice(2, 10)}`;

  const submission = {
    id: `sub-${Date.now()}`,
    studentId,
    studentCode,
    studentName,
    fileName,
    fileUrl: file ? `/uploads/${file.filename}` : null,
    fileSize,
    note: note || '',
    submittedAt: new Date().toLocaleString('vi-VN'),
    s3Key: `s3://ptit-lms-submissions-ap-southeast-1/${assignment.courseId}/${studentCode}_${fileName}`,
    kmsEncryption: 'AES-256 (alias/ptit-lms-s3-key)',
    versionId,
    score: null,
    feedback: 'Chờ giảng viên chấm điểm',
  };

  assignment.submissions.unshift(submission);
  saveDb();
  res.status(201).json(submission);
});

app.post('/api/assignments/:id/grade', (req, res) => {
  const assignment = db.assignments.find((a) => a.id === req.params.id);
  if (!assignment) return res.status(404).json({ error: 'Không tìm thấy bài tập' });
  const { submissionId, score, feedback } = req.body;
  const sub = assignment.submissions.find((s) => s.id === submissionId);
  if (!sub) return res.status(404).json({ error: 'Không tìm thấy bài nộp' });
  sub.score = Number(score);
  sub.feedback = feedback || 'Đã chấm điểm';
  saveDb();
  res.json(sub);
});

// Quizzes
app.get('/api/quizzes', (_req, res) => {
  res.json(db.quizzes);
});

app.post('/api/quizzes/:id/attempt', (req, res) => {
  const quiz = db.quizzes.find((q) => q.id === req.params.id);
  if (!quiz) return res.status(404).json({ error: 'Không tìm thấy bài kiểm tra' });

  const { studentId, studentName, studentCode, answers } = req.body;
  let correctCount = 0;
  quiz.questions.forEach((q, idx) => {
    if (answers[idx] === q.correctIndex) correctCount += 1;
  });
  const score = Number(((correctCount / quiz.questions.length) * 10).toFixed(1));
  const attempt = {
    id: `att-${Date.now()}`,
    studentId,
    studentName,
    studentCode,
    score,
    correctCount,
    totalQuestions: quiz.questions.length,
    completedAt: new Date().toLocaleString('vi-VN'),
  };
  quiz.attempts.unshift(attempt);
  saveDb();
  res.status(201).json(attempt);
});

// Discussions
app.get('/api/discussions', (_req, res) => {
  res.json(db.discussions);
});

app.post('/api/discussions', (req, res) => {
  const { courseId, authorName, authorRole, title, content } = req.body;
  const post = {
    id: `disc-${Date.now()}`,
    courseId: courseId || 'INT1416',
    authorName,
    authorRole,
    title,
    content,
    createdAt: new Date().toLocaleString('vi-VN'),
  };
  db.discussions.unshift(post);
  saveDb();
  res.status(201).json(post);
});

// ==================== AWS CLOUD OPERATIONS & SIMULATION APIS ====================
app.get('/api/aws/state', (_req, res) => {
  res.json(db.aws);
});

function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

// Switch traffic mode & simulate Auto Scaling Group reaction (Câu 2 Phần 2)
app.post('/api/aws/traffic-mode', (req, res) => {
  const { mode } = req.body; // 'normal' | 'registration_peak' | 'ddos_attack'
  db.aws.trafficMode = mode;

  if (mode === 'normal') {
    db.aws.autoScaling.desiredInstances = 2;
    db.aws.autoScaling.nodes = [
      { id: 'i-0a1b2c01', az: 'ap-southeast-1a', status: 'Healthy', cpu: 27, rps: 142 },
      { id: 'i-0a1b2c02', az: 'ap-southeast-1b', status: 'Healthy', cpu: 25, rps: 138 },
    ];
    db.aws.cloudfront.cacheHitRate = 94.5;
    db.aws.metricsHistory.push({
      time: formatTimeNow(),
      rps: 280,
      cpu: 26,
      latencyMs: 42,
      instances: 2,
      cdnHit: 95,
    });
  } else if (mode === 'registration_peak') {
    // High traffic: 6,400+ concurrent PTIT students (Đại học + Cao đẳng TTTT) -> Scale Out to 6 nodes
    db.aws.autoScaling.desiredInstances = 6;
    db.aws.autoScaling.nodes = [
      { id: 'i-0a1b2c01', az: 'ap-southeast-1a', status: 'Healthy', cpu: 62, rps: 420 },
      { id: 'i-0a1b2c02', az: 'ap-southeast-1b', status: 'Healthy', cpu: 60, rps: 410 },
      { id: 'i-0a1b2c03', az: 'ap-southeast-1a', status: 'Healthy', cpu: 58, rps: 395 },
      { id: 'i-0a1b2c04', az: 'ap-southeast-1b', status: 'Healthy', cpu: 59, rps: 405 },
      { id: 'i-0a1b2c05', az: 'ap-southeast-1a', status: 'Healthy', cpu: 55, rps: 380 },
      { id: 'i-0a1b2c06', az: 'ap-southeast-1b', status: 'Healthy', cpu: 56, rps: 390 },
    ];
    db.aws.cloudfront.cacheHitRate = 96.8;
    db.aws.metricsHistory.push(
      { time: formatTimeNow(), rps: 1850, cpu: 84, latencyMs: 118, instances: 2, cdnHit: 95 },
      { time: formatTimeNow(), rps: 2400, cpu: 58, latencyMs: 54, instances: 6, cdnHit: 97 }
    );
  } else if (mode === 'ddos_attack') {
    db.aws.autoScaling.desiredInstances = 4;
    db.aws.autoScaling.nodes = [
      { id: 'i-0a1b2c01', az: 'ap-southeast-1a', status: 'Healthy', cpu: 44, rps: 290 },
      { id: 'i-0a1b2c02', az: 'ap-southeast-1b', status: 'Healthy', cpu: 42, rps: 280 },
      { id: 'i-0a1b2c03', az: 'ap-southeast-1a', status: 'Healthy', cpu: 41, rps: 275 },
      { id: 'i-0a1b2c04', az: 'ap-southeast-1b', status: 'Healthy', cpu: 40, rps: 270 },
    ];
    db.aws.securityLogs.unshift({
      id: `waf-${Date.now()}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      sourceIp: '91.240.118.172 (Botnet)',
      rule: 'AWS Shield + WAF RateLimit-2000',
      attackType: 'L7 HTTP Flood DDoS (14,500 req/s mitigated at CloudFront Edge)',
      action: 'BLOCKED',
      severity: 'Critical',
    });
    db.aws.metricsHistory.push({
      time: formatTimeNow(),
      rps: 1115,
      cpu: 42,
      latencyMs: 58,
      instances: 4,
      cdnHit: 98,
    });
  }

  if (db.aws.metricsHistory.length > 16) {
    db.aws.metricsHistory = db.aws.metricsHistory.slice(-16);
  }
  saveDb();
  res.json(db.aws);
});

// Manual Backup Snapshot (Câu 2 Phần 1)
app.post('/api/aws/backups/snapshot', (req, res) => {
  const { resource } = req.body;
  const now = new Date();
  const snap = {
    id: `snap-manual-${now.getTime().toString().slice(-6)}`,
    resource: resource || 'Amazon RDS (ptit-lms-prod)',
    type: 'Manual On-Demand Snapshot',
    sizeGb: Number((48.6 + Math.random() * 1.4).toFixed(1)),
    createdAt: now.toLocaleString('vi-VN'),
    region: 'ap-southeast-1 → CRR ap-southeast-2',
    encrypted: 'AES-256 (AWS KMS)',
    status: 'Completed',
    retention: 'Lưu giữ vĩnh viễn theo chính sách PTIT',
  };
  db.aws.backups.unshift(snap);
  saveDb();
  res.status(201).json(snap);
});

// Simulate Security Attack blocked by AWS WAF
app.post('/api/aws/security/simulate-attack', (req, res) => {
  const { attackType } = req.body;
  const templates = {
    sqli: {
      sourceIp: '194.26.135.88',
      rule: 'AWSManagedRulesSQLiRuleSet',
      attackType: 'SQL Injection trên API điểm thi (/api/grades?student=1 UNION SELECT)',
      action: 'BLOCKED',
      severity: 'High',
    },
    xss: {
      sourceIp: '77.83.204.12',
      rule: 'AWSManagedRulesCommonRuleSet',
      attackType: 'Stored XSS trong Diễn đàn học phần',
      action: 'BLOCKED',
      severity: 'High',
    },
    bruteforce: {
      sourceIp: '118.69.211.54',
      rule: 'Cognito Advanced Security + WAF RateLimit',
      attackType: 'Brute-force mật khẩu cổng đăng nhập sinh viên PTIT',
      action: 'RATE_LIMITED',
      severity: 'Medium',
    },
  };
  const chosen = templates[attackType] || templates.sqli;
  const log = {
    id: `waf-${Date.now()}`,
    timestamp: new Date().toLocaleString('vi-VN'),
    ...chosen,
  };
  db.aws.securityLogs.unshift(log);
  saveDb();
  res.status(201).json(log);
});

// Disaster Recovery Simulation (Câu 2 Phần 3)
app.post('/api/aws/dr/simulate', (req, res) => {
  const { scenario } = req.body; // 'rds_az_failure' | 'ec2_node_crash' | 'data_corruption'
  const t0 = formatTimeNow();

  if (scenario === 'rds_az_failure') {
    db.aws.rds.primaryAz = 'ap-southeast-1b';
    db.aws.rds.standbyAz = 'ap-southeast-1a (Đang tái tạo)';
    db.aws.rds.status = 'Failover Completed (Active on ap-southeast-1b)';
    db.aws.drState = {
      activeIncident: 'rds_az_failure',
      phase: 'recovered',
      targetRtoSeconds: 60,
      targetRpoSeconds: 0,
      measuredRtoSeconds: 42,
      measuredRpoSeconds: 0,
      timeline: [
        { step: 1, time: t0, status: 'done', title: 'Phát hiện sự cố (CloudWatch Alarm)', detail: 'Mất kết nối Availability Zone ap-southeast-1a — RDS Primary không phản hồi trong 15 giây.' },
        { step: 2, time: t0, status: 'done', title: 'Đánh giá & Kích hoạt Failover tự động', detail: 'Amazon RDS Multi-AZ tự động kích hoạt chuyển đổi sang Standby Replica đồng bộ tại ap-southeast-1b.' },
        { step: 3, time: t0, status: 'done', title: 'Cập nhật DNS Endpoint & Khôi phục dữ liệu', detail: 'Route 53 / RDS CNAME trỏ sang node mới tại ap-southeast-1b. Dữ liệu giao dịch được bảo toàn tuyệt đối (RPO = 0s).' },
        { step: 4, time: t0, status: 'done', title: 'Kiểm tra Health Check & Đưa LMS hoạt động lại', detail: 'ALB xác nhận /api/health HTTP 200 OK. Toàn bộ sinh viên Đại học & CĐ TTTT tiếp tục học tập. Tổng RTO: 42 giây.' },
      ],
    };
  } else if (scenario === 'ec2_node_crash') {
    db.aws.autoScaling.nodes = [
      { id: 'i-0a1b2c01', az: 'ap-southeast-1a', status: 'Replaced (Healthy)', cpu: 31, rps: 150 },
      { id: 'i-0a1b2c02', az: 'ap-southeast-1b', status: 'Healthy', cpu: 29, rps: 145 },
    ];
    db.aws.drState = {
      activeIncident: 'ec2_node_crash',
      phase: 'recovered',
      targetRtoSeconds: 60,
      targetRpoSeconds: 0,
      measuredRtoSeconds: 34,
      measuredRpoSeconds: 0,
      timeline: [
        { step: 1, time: t0, status: 'done', title: 'Phát hiện lỗi EC2 Node (ALB Health Check)', detail: 'Instance i-0a1b2c01 không phản hồi /api/health sau 2 lần kiểm tra liên tiếp.' },
        { step: 2, time: t0, status: 'done', title: 'Cô lập lưu lượng tức thì', detail: 'Application Load Balancer ngắt lưu lượng tới node lỗi và chuyển 100% sang các node khỏe mạnh (không gián đoạn phiên nhờ Redis).' },
        { step: 3, time: t0, status: 'done', title: 'Tự phục hồi (Auto Scaling Self-Healing)', detail: 'ASG hủy instance lỗi và khởi tạo instance mới từ Golden AMI / Launch Template trong 34 giây.' },
        { step: 4, time: t0, status: 'done', title: 'Xác minh & Trở lại trạng thái tối ưu', detail: 'Instance mới vượt qua Health Check, cụm máy chủ khôi phục 100% công suất.' },
      ],
    };
  } else {
    db.aws.drState = {
      activeIncident: 'data_corruption',
      phase: 'recovered',
      targetRtoSeconds: 900,
      targetRpoSeconds: 300,
      measuredRtoSeconds: 285,
      measuredRpoSeconds: 0,
      timeline: [
        { step: 1, time: t0, status: 'done', title: 'Phát hiện sai lệch dữ liệu (CloudTrail & Audit Log)', detail: 'Phát hiện thao tác ghi đè bất thường lên bảng điểm học phần INT1416.' },
        { step: 2, time: t0, status: 'done', title: 'Kích hoạt chế độ bảo trì cục bộ', detail: 'Chuyển hướng tạm thời trên CloudFront, khóa quyền ghi để ngăn lan truyền lỗi.' },
        { step: 3, time: t0, status: 'done', title: 'Khôi phục Point-in-Time Recovery (PITR)', detail: 'Khôi phục Amazon RDS về thời điểm 1 phút trước sự cố từ Transaction Logs & S3 Versioning.' },
        { step: 4, time: t0, status: 'done', title: 'Kiểm thử toàn vẹn & Mở lại hệ thống', detail: 'Đối chiếu checksum điểm số khớp 100%. Đưa PTIT LMS hoạt động trở lại sau 4 phút 45 giây.' },
      ],
    };
  }

  saveDb();
  res.json(db.aws);
});

app.post('/api/aws/dr/reset', (_req, res) => {
  db.aws.rds.primaryAz = 'ap-southeast-1a';
  db.aws.rds.standbyAz = 'ap-southeast-1b';
  db.aws.rds.status = 'Available (Multi-AZ Sync)';
  db.aws.drState = {
    activeIncident: null,
    phase: 'normal',
    targetRtoSeconds: 60,
    targetRpoSeconds: 0,
    measuredRtoSeconds: null,
    measuredRpoSeconds: null,
    timeline: [],
  };
  saveDb();
  res.json(db.aws);
});

// Serve built frontend in production (for AWS EC2/Docker deployment)
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`PTIT LMS AWS Backend running on http://localhost:${PORT}`);
});
