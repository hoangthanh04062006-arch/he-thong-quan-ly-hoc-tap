# Hướng dẫn Triển khai PTIT LMS lên AWS (Chương 3 — AWS Management Console)

Chọn **Region `ap-southeast-1` (Asia Pacific — Singapore)** trên AWS Management Console để có độ trễ thấp nhất cho sinh viên PTIT tại Việt Nam.

---

## Bước 0: Đẩy mã nguồn lên GitHub (1 phút)
Tạo một repository mới trên GitHub tên `ptit-lms-aws`, sau đó chạy trong thư mục dự án:
```powershell
cd C:\Users\arthu\.gemini\antigravity\scratch\ptit-lms-aws
git remote add origin https://github.com/<TEN-GITHUB-CUA-BAN>/ptit-lms-aws.git
git branch -M main
git push -u origin main
```

---

## Cách 1 (Nhanh nhất — 3 phút có link HTTPS công khai): AWS App Runner
1. Đăng nhập **AWS Management Console** → chọn dịch vụ **AWS App Runner** (Region `ap-southeast-1`).
2. Nhấn **Create service**:
   - **Repository type:** Source code repository → kết nối GitHub → chọn repo `ptit-lms-aws`, nhánh `main`.
   - **Deployment trigger:** Automatic (tự cập nhật mỗi khi push code).
   - **Configure build:** Chọn **Use a configuration file** (AWS tự đọc file `apprunner.yaml` đã tạo sẵn trong repo!).
   - **Service name:** `ptit-lms-aws`
   - **Virtual CPU & Memory:** `1 vCPU & 2 GB` (hoặc `0.25 vCPU & 0.5 GB` để tiết kiệm).
   - **Auto scaling:** Min `1`, Max `6` instances.
   - **Health check:** Protocol `HTTP`, Path `/api/health`.
3. Nhấn **Create & deploy**. Sau ~3 phút, AWS sẽ cấp link HTTPS dạng:
   `https://xxxxxxxxxx.ap-southeast-1.awsapprunner.com`
   → Bạn gửi link này cho bất kỳ ai (giảng viên, thành viên nhóm) đều truy cập được 24/7!

---

## Cách 2 (Chuẩn kiến trúc hạ tầng Chương 2 & Chương 3): CloudFormation + EC2 + ALB
1. **Khởi tạo VPC Multi-AZ, ALB & S3 Mã hóa KMS:**
   - Mở dịch vụ **AWS CloudFormation** → **Create stack** → **Upload a template file** → chọn file `aws/cloudformation-ptit-lms.yaml`.
   - Đặt Stack name: `ptit-lms-infra` → **Submit**.
2. **Triển khai máy chủ ứng dụng EC2 (Amazon Linux 2023):**
   - Mở dịch vụ **EC2** → **Launch instances**:
     - **AMI:** Amazon Linux 2023 (Free Tier eligible).
     - **Instance type:** `t3.micro` hoặc `t2.micro` (Free Tier).
     - **Network settings:** Chọn VPC `ptit-lms-prod-vpc`, mở Security Group cổng `80 (HTTP)`, `3001`, và `22 (SSH)`.
     - **Advanced details → User data:** Dán nội dung file `aws/deploy-ec2-userdata.sh` (nhớ thay `REPO_URL` bằng link GitHub của bạn).
   - Nhấn **Launch instance**. Sau 2 phút, truy cập `http://<Public-IPv4-cua-EC2>` hoặc gắn EC2 vào Target Group `ptit-lms-prod-tg` của Application Load Balancer vừa tạo ở Bước 1!
