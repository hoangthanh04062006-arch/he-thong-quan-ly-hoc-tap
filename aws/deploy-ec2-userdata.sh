#!/bin/bash
# EC2 User Data Script - Tu dong trien khai PTIT LMS tren Amazon Linux 2023 (ap-southeast-1)
set -e

# 1. Cap nhat he thong va cai dat Node.js 22 + Git + Nginx
dnf update -y
dnf install -y git nginx
curl -fsSL https://rpm.nodesource.com/setup_22.x | bash -
dnf install -y nodejs

# 2. Clone ma nguon tu GitHub (THAY URL REPO CUA BAN VAO DAY)
REPO_URL="https://github.com/hoangthanh04062006-arch/he-thong-quan-ly-hoc-tap-ptit-aws.git"
mkdir -p /opt/ptit-lms
git clone "$REPO_URL" /opt/ptit-lms
cd /opt/ptit-lms

# 3. Cai dat va build giao dien production
npm ci
npm run build

# 4. Tao systemd service de tu dong khoi dong cung EC2
cat << 'EOF' > /etc/systemd/system/ptit-lms.service
[Unit]
Description=PTIT LMS on AWS Node.js Server
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/ptit-lms
Environment=NODE_ENV=production
Environment=PORT=3001
ExecStart=/usr/bin/node /opt/ptit-lms/server/index.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ptit-lms
systemctl start ptit-lms

# 5. Cau hinh Nginx Reverse Proxy cong 80 -> 3001 (phuc vu ALB Health Check /api/health)
cat << 'EOF' > /etc/nginx/conf.d/ptit-lms.conf
server {
    listen 80 default_server;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

rm -f /etc/nginx/conf.d/default.conf || true
systemctl enable nginx
systemctl restart nginx
