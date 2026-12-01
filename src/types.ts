export interface User {
  id: string;
  code: string;
  name: string;
  email: string;
  role: 'student' | 'lecturer' | 'admin';
  roleLabel: string;
  program: string;
  campus: string;
  cognitoGroup: string;
  iamRole: string;
  avatar: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: 'video' | 'pdf';
  duration: string;
  cdnUrl: string;
  s3Key: string;
  completed: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  credits: number;
  semester: string;
  programType: string;
  lecturer: string;
  enrolledCount: number;
  progress: number;
  thumbnailColor: string;
  description: string;
  modules: CourseModule[];
}

export interface Submission {
  id: string;
  studentId: string;
  studentCode: string;
  studentName: string;
  fileName: string;
  fileUrl?: string | null;
  fileSize: string;
  note?: string;
  submittedAt: string;
  s3Key: string;
  kmsEncryption: string;
  versionId: string;
  score: number | null;
  feedback: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  dueDate: string;
  maxScore: number;
  description: string;
  submissions: Submission[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  studentName: string;
  studentCode: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  completedAt: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  questions: QuizQuestion[];
  attempts: QuizAttempt[];
}

export interface Discussion {
  id: string;
  courseId: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
  title: string;
  content: string;
}

export interface AwsNode {
  id: string;
  az: string;
  status: string;
  cpu: number;
  rps: number;
}

export interface MetricPoint {
  time: string;
  rps: number;
  cpu: number;
  latencyMs: number;
  instances: number;
  cdnHit: number;
}

export interface BackupRecord {
  id: string;
  resource: string;
  type: string;
  sizeGb: number;
  createdAt: string;
  region: string;
  encrypted: string;
  status: string;
  retention: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  sourceIp: string;
  rule: string;
  attackType: string;
  action: string;
  severity: string;
}

export interface DrTimelineStep {
  step: number;
  time: string;
  status: string;
  title: string;
  detail: string;
}

export interface AwsState {
  region: string;
  vpcId: string;
  trafficMode: 'normal' | 'registration_peak' | 'ddos_attack';
  autoScaling: {
    minInstances: number;
    maxInstances: number;
    desiredInstances: number;
    targetCpu: number;
    instanceType: string;
    nodes: AwsNode[];
  };
  rds: {
    engine: string;
    primaryAz: string;
    standbyAz: string;
    status: string;
    replicationLagMs: number;
    storageEncrypted: boolean;
    kmsKey: string;
  };
  cloudfront: {
    distributionId: string;
    domain: string;
    cacheHitRate: number;
    edgeLocations: string;
    tlsPolicy: string;
  };
  metricsHistory: MetricPoint[];
  backups: BackupRecord[];
  securityLogs: SecurityLog[];
  drState: {
    activeIncident: string | null;
    phase: string;
    targetRtoSeconds: number;
    targetRpoSeconds: number;
    measuredRtoSeconds: number | null;
    measuredRpoSeconds: number | null;
    timeline: DrTimelineStep[];
  };
}
