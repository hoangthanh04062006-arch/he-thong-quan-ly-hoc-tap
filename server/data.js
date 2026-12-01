export const initialUsers = [
  {
    id: 'sv-dh-01',
    code: 'B23DCCN108',
    name: 'Nguyễn Minh Anh',
    email: 'anhnm.b23cn108@stu.ptit.edu.vn',
    role: 'student',
    roleLabel: 'Sinh viên Hệ Đại học',
    program: 'Hệ Đại học chính quy — Công nghệ thông tin',
    campus: 'Cơ sở Hà Nội (Km10 Nguyễn Trãi)',
    cognitoGroup: 'ptit-students-undergrad',
    iamRole: 'arn:aws:iam::202611150001:role/PTIT-LMS-StudentReadWrite',
    avatar: 'MA',
  },
  {
    id: 'sv-cd-01',
    code: 'C26CDTT042',
    name: 'Trần Quốc Bảo',
    email: 'baotq.c26tt042@stu.ptit.edu.vn',
    role: 'student',
    roleLabel: 'Sinh viên Hệ Cao đẳng (CĐ TTTT)',
    program: 'Hệ Cao đẳng TTTT (Sáp nhập vào PTIT từ 15/11/2026)',
    campus: 'Cơ sở Đào tạo Cao đẳng — 36A Phạm Văn Đồng',
    cognitoGroup: 'ptit-students-college-vci',
    iamRole: 'arn:aws:iam::202611150001:role/PTIT-LMS-StudentReadWrite',
    avatar: 'QB',
  },
  {
    id: 'gv-01',
    code: 'GV.CNTT.015',
    name: 'TS. Lê Hoàng Nam',
    email: 'namlh@ptit.edu.vn',
    role: 'lecturer',
    roleLabel: 'Giảng viên',
    program: 'Khoa Công nghệ thông tin 1 — Bộ môn Điện toán đám mây',
    campus: 'Học viện Công nghệ Bưu chính Viễn thông',
    cognitoGroup: 'ptit-lecturers',
    iamRole: 'arn:aws:iam::202611150001:role/PTIT-LMS-LecturerManage',
    avatar: 'LN',
  },
  {
    id: 'admin-01',
    code: 'AWS-OPS-01',
    name: 'Phạm Đức Duy',
    email: 'duypd.cloud@ptit.edu.vn',
    role: 'admin',
    roleLabel: 'Quản trị LMS & AWS Cloud',
    program: 'Trung tâm Hạ tầng Số & Điện toán Đám mây PTIT',
    campus: 'PTIT Cloud Operations Center (ap-southeast-1)',
    cognitoGroup: 'ptit-cloud-admins',
    iamRole: 'arn:aws:iam::202611150001:role/PTIT-LMS-CloudAdminFull',
    avatar: 'DD',
  },
];

export const initialCourses = [
  {
    id: 'INT1416',
    code: 'INT1416',
    title: 'Điện toán Đám mây & Kiến trúc AWS',
    credits: 3,
    semester: 'Học kỳ 1 — 2026–2027',
    programType: 'Hệ Đại học & Liên thông',
    lecturer: 'TS. Lê Hoàng Nam',
    enrolledCount: 142,
    progress: 72,
    thumbnailColor: 'from-red-700 to-rose-900',
    description:
      'Thiết kế, triển khai và vận hành các hệ thống phân tán độ sẵn sàng cao trên nền tảng Amazon Web Services (VPC, EC2, ALB, Auto Scaling, RDS Multi-AZ, S3, CloudFront, WAF).',
    modules: [
      {
        id: 'm1',
        title: 'Chương 1: Tổng quan Điện toán Đám mây & Kiến trúc VPC trên AWS',
        lessons: [
          {
            id: 'l1',
            title: 'Bài 1.1: Mô hình trách nhiệm chung & AWS Global Infrastructure',
            type: 'video',
            duration: '38 phút',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1416/chuong1-global-infra.m3u8',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1416/ch1/video1.mp4',
            completed: true,
          },
          {
            id: 'l2',
            title: 'Slide Bài giảng: Thiết kế VPC Public/Private Subnets cho PTIT LMS',
            type: 'pdf',
            duration: '2.4 MB',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1416/vpc-design-ptit.pdf',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1416/ch1/vpc-design.pdf',
            completed: true,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Chương 2: Điều phối Lưu lượng, Auto Scaling & Bảo mật Dữ liệu',
        lessons: [
          {
            id: 'l3',
            title: 'Bài 2.1: Application Load Balancer (ALB) & Amazon CloudFront CDN',
            type: 'video',
            duration: '45 phút',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1416/alb-cloudfront.m3u8',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1416/ch2/alb.mp4',
            completed: true,
          },
          {
            id: 'l4',
            title: 'Bài 2.2: Sao lưu RDS Multi-AZ, AWS KMS & Quy trình Disaster Recovery',
            type: 'video',
            duration: '52 phút',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1416/dr-kms-rds.m3u8',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1416/ch2/dr.mp4',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    id: 'CDTT204',
    code: 'CDTT204',
    title: 'Quản trị Hệ thống & Dịch vụ Mạng (Hệ CĐ TTTT)',
    credits: 3,
    semester: 'Học kỳ 1 — 2026–2027',
    programType: 'Hệ Cao đẳng TTTT (Sáp nhập 15/11/2026)',
    lecturer: 'TS. Lê Hoàng Nam',
    enrolledCount: 98,
    progress: 60,
    thumbnailColor: 'from-amber-600 to-red-800',
    description:
      'Học phần thuộc chương trình chuyển đổi số thống nhất sau sáp nhập Trường Cao đẳng Thông tin và Truyền thông vào PTIT (15/11/2026). Tập trung quản trị Linux Server, Docker và triển khai ứng dụng lên AWS EC2.',
    modules: [
      {
        id: 'm3',
        title: 'Chương 1: Quản trị máy chủ Linux & Triển khai trên EC2',
        lessons: [
          {
            id: 'l5',
            title: 'Bài 1.1: Khởi tạo EC2 Instance, Security Group & SSH Key Pair',
            type: 'video',
            duration: '40 phút',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/cdtt204/ec2-setup.m3u8',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/cdtt204/ec2-setup.mp4',
            completed: true,
          },
          {
            id: 'l6',
            title: 'Tài liệu Thực hành Lab 01: Tích hợp tài khoản sinh viên CĐ TTTT vào PTIT Cognito',
            type: 'pdf',
            duration: '1.8 MB',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/cdtt204/lab01-cognito.pdf',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/cdtt204/lab01.pdf',
            completed: false,
          },
        ],
      },
    ],
  },
  {
    id: 'INT1332',
    code: 'INT1332',
    title: 'Lập trình Web & Kiến trúc Cloud-Native',
    credits: 3,
    semester: 'Học kỳ 1 — 2026–2027',
    programType: 'Hệ Đại học chính quy',
    lecturer: 'ThS. Nguyễn Thu Hương',
    enrolledCount: 165,
    progress: 85,
    thumbnailColor: 'from-slate-800 to-slate-950',
    description:
      'Xây dựng ứng dụng web hiện đại tách biệt Frontend SPA (S3 + CloudFront) và Stateless Backend API (ECS/EC2 + RDS + ElastiCache).',
    modules: [
      {
        id: 'm4',
        title: 'Chương 1: Kiến trúc Stateless Web & Caching với ElastiCache Redis',
        lessons: [
          {
            id: 'l7',
            title: 'Bài 1.1: Tối ưu phiên đăng nhập JWT & Redis Session Store',
            type: 'video',
            duration: '34 phút',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1332/redis-session.m3u8',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1332/redis.mp4',
            completed: true,
          },
        ],
      },
    ],
  },
  {
    id: 'INT1450',
    code: 'INT1450',
    title: 'An toàn Thông tin & Bảo mật Hạ tầng Đám mây',
    credits: 3,
    semester: 'Học kỳ 1 — 2026–2027',
    programType: 'Chung — Đại học & Cao đẳng PTIT',
    lecturer: 'TS. Lê Hoàng Nam',
    enrolledCount: 184,
    progress: 48,
    thumbnailColor: 'from-emerald-700 to-teal-950',
    description:
      'Phân quyền IAM nguyên tắc đặc quyền tối thiểu, mã hóa KMS, phòng chống SQLi/XSS/DDoS bằng AWS WAF & AWS Shield, sao lưu và phục hồi thảm họa.',
    modules: [
      {
        id: 'm5',
        title: 'Chương 1: IAM, AWS WAF & Mã hóa dữ liệu KMS',
        lessons: [
          {
            id: 'l8',
            title: 'Bài 1.1: Chính sách phân quyền RBAC trên Amazon Cognito & IAM',
            type: 'pdf',
            duration: '3.1 MB',
            cdnUrl: 'https://d2ptitlms99.cloudfront.net/int1450/iam-rbac.pdf',
            s3Key: 's3://ptit-lms-materials-ap-southeast-1/int1450/iam-rbac.pdf',
            completed: true,
          },
        ],
      },
    ],
  },
];

export const initialAssignments = [
  {
    id: 'asg-1',
    courseId: 'INT1416',
    title: 'Bài tập lớn: Thiết kế kiến trúc PTIT LMS độ sẵn sàng cao trên AWS',
    dueDate: '2026-12-15 23:59',
    maxScore: 10,
    description:
      'Vẽ sơ đồ kiến trúc Multi-AZ VPC, phân tích ưu nhược điểm các dịch vụ AWS lựa chọn (EC2, ALB, RDS, S3, CloudFront) và nộp báo cáo PDF.',
    submissions: [
      {
        id: 'sub-1',
        studentId: 'sv-dh-01',
        studentCode: 'B23DCCN108',
        studentName: 'Nguyễn Minh Anh',
        fileName: 'B23DCCN108_KienTruc_PTIT_LMS_AWS.pdf',
        fileSize: '2.1 MB',
        submittedAt: '2026-11-30 20:14',
        s3Key: 's3://ptit-lms-submissions-ap-southeast-1/INT1416/B23DCCN108_v1.pdf',
        kmsEncryption: 'AES-256 (alias/ptit-lms-s3-key)',
        versionId: 'vId-9f81a2c3',
        score: 9.2,
        feedback: 'Thiết kế Multi-AZ rõ ràng, phân tích RTO/RPO tốt.',
      },
    ],
  },
  {
    id: 'asg-2',
    courseId: 'CDTT204',
    title: 'Lab 02: Cấu hình Auto Scaling Group & CloudWatch Alarm',
    dueDate: '2026-12-18 23:59',
    maxScore: 10,
    description:
      'Triển khai Launch Template trên AWS Management Console và cấu hình chính sách Scale Out khi CPU trung bình vượt 65%.',
    submissions: [],
  },
  {
    id: 'asg-3',
    courseId: 'INT1450',
    title: 'Bài tập 03: Xây dựng chính sách sao lưu RDS & Quy trình khôi phục sự cố',
    dueDate: '2026-12-20 23:59',
    maxScore: 10,
    description:
      'Đề xuất kịch bản sự cố mất AZ chính và đánh giá RTO/RPO cho hệ thống LMS PTIT sau sáp nhập.',
    submissions: [],
  },
];

export const initialQuizzes = [
  {
    id: 'quiz-1',
    courseId: 'INT1416',
    title: 'Kiểm tra nhanh Chương 2: Kiến trúc AWS & Điều phối lưu lượng',
    durationMinutes: 15,
    questions: [
      {
        id: 'q1',
        question:
          'Dịch vụ AWS nào giúp phân phối video bài giảng và tài liệu tĩnh từ Amazon S3 đến sinh viên PTIT với độ trễ thấp nhất qua Edge Locations?',
        options: [
          'Amazon CloudFront',
          'AWS Direct Connect',
          'Amazon Glacier',
          'AWS CloudTrail',
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question:
          'Để đảm bảo RPO = 0 (không mất dữ liệu giao dịch) và tự động Failover khi Availability Zone chính gặp sự cố, Amazon RDS nên được cấu hình ở chế độ nào?',
        options: [
          'Single-AZ với Manual Snapshot hàng tuần',
          'Multi-AZ Deployment (Synchronous Standby Replica)',
          'Chỉ dùng Read Replica khác Region',
          'Lưu CSDL trực tiếp trên EBS của EC2',
        ],
        correctIndex: 1,
      },
      {
        id: 'q3',
        question:
          'Trong giai đoạn cao điểm đăng ký tín chỉ và thi trực tuyến của sinh viên PTIT (bao gồm cả hệ CĐ TTTT sau sáp nhập 15/11/2026), cặp dịch vụ nào tự động mở rộng máy chủ ứng dụng và cân bằng tải HTTP/HTTPS?',
        options: [
          'Amazon S3 & AWS KMS',
          'Application Load Balancer (ALB) & EC2 Auto Scaling Group',
          'AWS Backup & Amazon Athena',
          'AWS Artifact & Amazon SES',
        ],
        correctIndex: 1,
      },
      {
        id: 'q4',
        question:
          'Dịch vụ nào bảo vệ tầng ứng dụng của PTIT LMS trước các cuộc tấn công SQL Injection, XSS và HTTP Flood ngay tại biên mạng?',
        options: [
          'AWS WAF kết hợp AWS Shield',
          'Amazon ElastiCache',
          'AWS CodePipeline',
          'Amazon SQS',
        ],
        correctIndex: 0,
      },
    ],
    attempts: [
      {
        id: 'att-1',
        studentId: 'sv-dh-01',
        studentName: 'Nguyễn Minh Anh',
        studentCode: 'B23DCCN108',
        score: 10,
        correctCount: 4,
        totalQuestions: 4,
        completedAt: '2026-11-29 15:22',
      },
    ],
  },
];

export const initialDiscussions = [
  {
    id: 'disc-1',
    courseId: 'INT1416',
    authorName: 'TS. Lê Hoàng Nam',
    authorRole: 'Giảng viên',
    createdAt: '2026-11-30 09:15',
    title: 'Thông báo hợp nhất tài khoản sinh viên CĐ TTTT vào hệ thống PTIT LMS',
    content:
      'Chào các em, kể từ ngày 15/11/2026 sau khi Trường Cao đẳng Thông tin và Truyền thông sáp nhập vào PTIT, toàn bộ sinh viên hai hệ đã được đồng bộ định danh trên Amazon Cognito User Pool chung. Các em có thể xem bài giảng và nộp bài bình thường.',
  },
  {
    id: 'disc-2',
    courseId: 'INT1416',
    authorName: 'Trần Quốc Bảo (C26CDTT042)',
    authorRole: 'Sinh viên Hệ Cao đẳng',
    createdAt: '2026-12-01 14:30',
    title: 'Hỏi về cấu hình S3 Lifecycle chuyển bản ghi cũ sang Glacier',
    content:
      'Thưa thầy, đối với video bài giảng của các học kỳ trước (sau 180 ngày ít truy cập), mình nên cấu hình S3 Lifecycle chuyển sang S3 Standard-IA hay S3 Glacier Instant Retrieval để tối ưu chi phí cho học viện ạ?',
  },
];

export const initialAwsState = {
  region: 'ap-southeast-1 (Singapore)',
  vpcId: 'vpc-0ptit2026lms (10.0.0.0/16)',
  trafficMode: 'normal', // 'normal' | 'registration_peak' | 'ddos_attack'
  autoScaling: {
    minInstances: 2,
    maxInstances: 8,
    desiredInstances: 2,
    targetCpu: 65,
    instanceType: 'c6i.large (2 vCPU, 4 GB RAM)',
    nodes: [
      { id: 'i-0a1b2c01', az: 'ap-southeast-1a', status: 'Healthy', cpu: 28, rps: 145 },
      { id: 'i-0a1b2c02', az: 'ap-southeast-1b', status: 'Healthy', cpu: 25, rps: 138 },
    ],
  },
  rds: {
    engine: 'Amazon RDS PostgreSQL 16.4 (Multi-AZ)',
    primaryAz: 'ap-southeast-1a',
    standbyAz: 'ap-southeast-1b',
    status: 'Available (Multi-AZ Sync)',
    replicationLagMs: 0,
    storageEncrypted: true,
    kmsKey: 'arn:aws:kms:ap-southeast-1:202611150001:key/ptit-rds-aes256',
  },
  cloudfront: {
    distributionId: 'E2PTITLMSCDN26',
    domain: 'd2ptitlms99.cloudfront.net',
    cacheHitRate: 94.2,
    edgeLocations: 'Hà Nội, TP.HCM, Singapore',
    tlsPolicy: 'TLSv1.3_2025',
  },
  metricsHistory: [
    { time: '22:10', rps: 260, cpu: 26, latencyMs: 42, instances: 2, cdnHit: 94 },
    { time: '22:12', rps: 285, cpu: 28, latencyMs: 44, instances: 2, cdnHit: 94 },
    { time: '22:14', rps: 310, cpu: 30, latencyMs: 45, instances: 2, cdnHit: 95 },
    { time: '22:16', rps: 295, cpu: 29, latencyMs: 43, instances: 2, cdnHit: 94 },
    { time: '22:18', rps: 283, cpu: 27, latencyMs: 41, instances: 2, cdnHit: 95 },
  ],
  backups: [
    {
      id: 'snap-20261201-0200',
      resource: 'Amazon RDS (ptit-lms-prod)',
      type: 'Automated Daily Snapshot',
      sizeGb: 48.6,
      createdAt: '2026-12-01 02:00:00',
      region: 'ap-southeast-1 → CRR ap-southeast-2',
      encrypted: 'AES-256 (AWS KMS)',
      status: 'Completed',
      retention: '35 ngày (PITR enabled)',
    },
    {
      id: 's3-ver-20261201-0000',
      resource: 'Amazon S3 (ptit-lms-materials & submissions)',
      type: 'Versioning + Cross-Region Replication',
      sizeGb: 312.4,
      createdAt: '2026-12-01 00:00:00',
      region: 'ap-southeast-1 → ap-southeast-2',
      encrypted: 'SSE-KMS (AES-256)',
      status: 'Synced',
      retention: 'Glacier sau 180 ngày',
    },
  ],
  securityLogs: [
    {
      id: 'waf-01',
      timestamp: '2026-12-01 21:48:12',
      sourceIp: '185.220.101.44',
      rule: 'AWSManagedRulesSQLiRuleSet',
      attackType: 'SQL Injection (/api/courses?id=1 OR 1=1)',
      action: 'BLOCKED',
      severity: 'High',
    },
    {
      id: 'waf-02',
      timestamp: '2026-12-01 21:55:03',
      sourceIp: '103.42.118.92',
      rule: 'RateBasedRule-2000req-5min',
      attackType: 'HTTP Flood / Credential Stuffing',
      action: 'RATE_LIMITED',
      severity: 'Medium',
    },
    {
      id: 'waf-03',
      timestamp: '2026-12-01 22:05:41',
      sourceIp: '45.134.26.19',
      rule: 'AWSManagedRulesCommonRuleSet (XSS)',
      attackType: 'Cross-Site Scripting (<script> payload)',
      action: 'BLOCKED',
      severity: 'High',
    },
  ],
  drState: {
    activeIncident: null, // null | 'rds_az_failure' | 'ec2_node_crash' | 'data_corruption'
    phase: 'normal', // 'normal' | 'detecting' | 'recovering' | 'verifying' | 'recovered'
    targetRtoSeconds: 60,
    targetRpoSeconds: 0,
    measuredRtoSeconds: null,
    measuredRpoSeconds: null,
    timeline: [],
  },
};
