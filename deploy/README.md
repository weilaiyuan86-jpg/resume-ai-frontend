# Nginx 部署配置说明

本文档说明如何使用 EvalShare 项目的 Nginx 部署配置。

## 📁 文件结构

```
/Users/zhangyang/Downloads/app/
├── nginx.conf                    # 主配置文件（生产环境）
├── deploy/
│   ├── nginx-site.conf          # 站点配置文件模板
│   ├── docker-nginx.conf        # Docker 环境配置
│   └── README.md                # 本文档
└── scripts/
    └── setup-nginx.sh           # Nginx 安装配置脚本
```

## 🚀 快速开始

### 方法一：使用自动化脚本（推荐）

```bash
# 完整安装（安装 Nginx + Brotli + 配置）
sudo ./scripts/setup-nginx.sh --all

# 或分步执行
sudo ./scripts/setup-nginx.sh --install     # 安装 Nginx
sudo ./scripts/setup-nginx.sh --brotli      # 安装 Brotli 模块
sudo ./scripts/setup-nginx.sh --config      # 复制配置文件
sudo ./scripts/setup-nginx.sh --test        # 测试配置
sudo ./scripts/setup-nginx.sh --restart     # 重启 Nginx
```

### 方法二：手动配置

#### 1. 安装 Nginx

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install nginx
```

**CentOS/RHEL:**
```bash
sudo yum install epel-release
sudo yum install nginx
```

**Alpine:**
```bash
apk add nginx
```

#### 2. 复制配置文件

```bash
# 备份原有配置
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup

# 复制新配置
sudo cp nginx.conf /etc/nginx/nginx.conf
```

#### 3. 测试并启动

```bash
# 测试配置
sudo nginx -t

# 启动/重启 Nginx
sudo systemctl restart nginx
# 或
sudo service nginx restart
```

## 🔧 配置说明

### 性能优化

| 配置项 | 值 | 说明 |
|--------|-----|------|
| `gzip_comp_level` | 9 | Gzip 最高压缩级别 |
| `brotli_comp_level` | 11 | Brotli 最高压缩级别 |
| `gzip_min_length` | 256 | 最小压缩文件大小 |
| `gzip_types` | 多种 MIME | 包含所有常用类型 |

### 缓存策略

| 文件类型 | 缓存时间 | Cache-Control |
|----------|----------|---------------|
| HTML | 不缓存 | `no-store` |
| JS/CSS (含 hash) | 1年 | `public, max-age=31536000, immutable` |
| 图片 | 1年 | `public, max-age=31536000, immutable` |
| 字体 | 1年 | `public, max-age=31536000, immutable` |
| Service Worker | 1小时 | `public, must-revalidate` |
| JSON | 1小时 | `public, must-revalidate` |

### 安全头

- `X-Frame-Options: SAMEORIGIN` - 防止点击劫持
- `X-Content-Type-Options: nosniff` - 防止 MIME 嗅探
- `X-XSS-Protection: 1; mode=block` - XSS 保护
- `Strict-Transport-Security` - HSTS（强制 HTTPS）
- `Content-Security-Policy` - CSP 内容安全策略

## 🐳 Docker 部署

### 使用 docker-compose.yml

项目已配置 Docker Compose，Nginx 配置会自动加载：

```bash
docker-compose up -d
```

### 使用 Dockerfile

```dockerfile
FROM nginx:alpine
COPY deploy/docker-nginx.conf /etc/nginx/nginx.conf
COPY dist /usr/share/nginx/html
EXPOSE 80 8080
```

### 构建并运行

```bash
# 构建镜像
docker build -t evalshare-nginx .

# 运行容器
docker run -d -p 80:80 -p 8080:8080 --name evalshare-nginx evalshare-nginx
```

## 🔒 SSL/TLS 配置

### 使用 Let's Encrypt (Certbot)

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 申请证书
sudo certbot --nginx -d evalshare.com -d www.evalshare.com

# 自动续期测试
sudo certbot renew --dry-run
```

### 手动配置 SSL

编辑 `/etc/nginx/nginx.conf`，修改 SSL 证书路径：

```nginx
ssl_certificate /path/to/your/fullchain.pem;
ssl_certificate_key /path/to/your/privkey.pem;
```

## 📊 监控和日志

### 日志位置

- 访问日志: `/var/log/nginx/access.log`
- 错误日志: `/var/log/nginx/error.log`

### 健康检查

```bash
# Nginx 健康检查
curl http://localhost:8080/health

# 预期输出: healthy
```

### 查看状态

```bash
# 使用 systemctl
sudo systemctl status nginx

# 查看进程
ps aux | grep nginx

# 查看连接
ss -tuln | grep :80
```

## 🛠️ 故障排除

### 配置测试失败

```bash
# 检查配置文件语法
sudo nginx -t

# 查看详细错误
sudo nginx -t 2>&1
```

### 端口冲突

```bash
# 检查 80 端口占用
sudo lsof -i :80
# 或
sudo netstat -tlnp | grep :80

# 停止占用进程后重启 Nginx
sudo systemctl restart nginx
```

### 权限问题

```bash
# 检查文件权限
sudo chown -R www-data:www-data /var/www/evalshare.com
sudo chmod -R 755 /var/www/evalshare.com

# 检查 SELinux (CentOS/RHEL)
sudo setenforce 0  # 临时禁用
# 或配置正确的 SELinux 策略
```

### Brotli 模块未加载

```bash
# 检查已加载模块
nginx -V 2>&1 | grep brotli

# 如果未安装，运行安装脚本
sudo ./scripts/setup-nginx.sh --brotli
```

## 📝 自定义配置

### 修改站点配置模板

1. 复制模板:
   ```bash
   sudo cp deploy/nginx-site.conf /etc/nginx/sites-available/your-site
   ```

2. 替换变量:
   - `{{DOMAIN}}` → 你的域名
   - `{{API_PORT}}` → API 端口
   - `{{SSL_CERT_PATH}}` → SSL 证书路径

3. 启用站点:
   ```bash
   sudo ln -s /etc/nginx/sites-available/your-site /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   ```

## 🔗 相关文档

- [Nginx 官方文档](https://nginx.org/en/docs/)
- [Brotli 模块](https://github.com/google/ngx_brotli)
- [Let's Encrypt](https://letsencrypt.org/)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)

## 📮 支持

如遇问题，请检查：
1. Nginx 错误日志: `sudo tail -f /var/log/nginx/error.log`
2. 系统日志: `sudo journalctl -u nginx -f`
3. 配置文件语法: `sudo nginx -t`
