# PTIT LMS on AWS — Hệ thống Quản lý Học tập Sinh viên PTIT trên nền tảng AWS

Sản phẩm web phục vụ đề tài: **"Nghiên cứu, thiết kế hệ thống quản lý học tập của sinh viên PTIT trên nền tảng AWS"** (tích hợp đào tạo **Hệ Đại học chính quy** và **Hệ Cao đẳng Thông tin & Truyền thông** sáp nhập vào PTIT từ ngày **15/11/2026**).

## 1. Cấu trúc sản phẩm theo Đề cương báo cáo
- **Cổng Học tập PTIT LMS (Chương 1 & 2):**
  - **Học phần & Bài giảng:** Phân loại Hệ Đại học & Hệ Cao đẳng TTTT, phân phối video/PDF qua Amazon CloudFront + S3, đánh dấu tiến độ, giảng viên đăng bài giảng mới.
  - **Bài tập & Nộp bài:** Upload tệp bài nộp thật lên máy chủ (mô phỏng S3 Presigned URL + Versioning + SSE-KMS AES-256), giảng viên chấm điểm trực tuyến.
  - **Kiểm tra trực tuyến:** Thi trắc nghiệm chấm điểm tự động và lưu lịch sử điểm.
  - **Diễn đàn & Thông báo:** Giao tiếp sinh viên – giảng viên, thông báo đồng bộ tài khoản sau sáp nhập 15/11/2026.
  - **Chuyển đổi vai trò (Amazon Cognito SSO):** Sinh viên Đại học (`B23DCCN108`), Sinh viên Cao đẳng TTTT (`C26CDTT042`), Giảng viên (`GV.CNTT.015`), Quản trị Cloud (`AWS-OPS-01`).
- **Bảng điều khiển Hạ tầng & Vận hành AWS (Chương 2, Chương 3 & Câu 2):**
  - **Kiến trúc AWS & Ưu/Nhược điểm (CLO1):** Sơ đồ Multi-AZ VPC tương tác và bảng phân tích ưu/nhược điểm từng dịch vụ AWS.
  - **Điều phối Lưu lượng & Auto Scaling (Câu 2 - Phần 2):** Chuyển đổi kịch bản tải ngày thường / cao điểm đăng ký tín chỉ (~6.400 SV) / DDoS L7 kèm biểu đồ CloudWatch trực quan.
  - **Sao lưu & Bảo mật (Câu 2 - Phần 1):** Tạo RDS Snapshot tức thì, ma trận phân quyền Cognito/IAM và giả lập tấn công SQLi/XSS/Brute-force bị AWS WAF chặn.
  - **Khôi phục Sự cố & RTO/RPO (Câu 2 - Phần 3):** Diễn tập 3 kịch bản sự cố (Mất AZ chính RDS Multi-AZ Failover, Sập EC2 Node Self-Healing, Lỗi dữ liệu PITR) kèm tiến trình 4 bước và đo RTO/RPO.

## 2. Chạy sản phẩm tại máy cục bộ (Local)
```bash
npm install
npm run dev
```
- Frontend Vite: `http://localhost:5173`
- Backend Express API & Health Check: `http://localhost:3001/api/health`

## 3. Triển khai lên AWS (Chương 3 — AWS Management Console)
1. **Hạ tầng IaC:** Sử dụng mẫu `aws/cloudformation-ptit-lms.yaml` trong dịch vụ **AWS CloudFormation** để khởi tạo VPC Multi-AZ, Public/Private Subnets, Application Load Balancer và Amazon S3 Bucket mã hóa KMS.
2. **Đóng gói Container:** Build Docker image từ `Dockerfile` và đẩy lên **Amazon ECR** để chạy trên **Amazon ECS Fargate** hoặc **EC2 Auto Scaling Group** (Health check tại `/api/health`).
