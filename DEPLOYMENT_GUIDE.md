# 🚀 EvalShare 网站部署上线完整教程

> 本文档包含所有性能优化后的部署步骤和配置说明
> 
> 最后更新：2026-02-23

---

## 📋 目录

1. [优化成果总结](#一优化成果总结)
2. [环境准备](#二环境准备)
3. [构建部署](#三构建部署)
4. [Nginx 配置](#四nginx-配置)
5. [性能验证](#五性能验证)
6. [监控维护](#六监控维护)
7. [故障排查](#七故障排查)

---

## 一、优化成果总结

### ✅ 已完成的性能优化

| 优化项 | 改进前 | 改进后 | 预期提升 |
|--------|--------|--------|----------|
| **Recharts 导入** | 全量导入 265KB | 按需导入 ~80KB | 节省 70% |
| **图片加载** | 同步加载 | 懒加载 + WebP | 首屏 -30% |
| **Service Worker** | 基础缓存 | LRU + 智能降级 | 缓存效率 +50% |
| **资源预加载** | 无 | Prefetch + Prerender | 导航速度 +40% |
| **Gzip 压缩** | 无 | Level 9 | 传输 -70% |
| **Brotli 压缩** | 无 | Level 11 | 传输 -80% |
| **CSS 处理** | 标准 | Lightning CSS | 构建速度 +30% |
| **性能监控** | 无 | 完整 Web Vitals | 可观测性 |

### 📁 新增/修改的文件

```
app/
├── nginx.conf                          # 生产环境 Nginx 配置
├── vite.config.ts                      # 优化后的构建配置
├── index.html                          # 资源预加载优化
├── package.json                        # 新增分析脚本
├── public/
│   └── sw.js                           # 优化的 Service Worker
├── src/
│   ├── components/
│   │   └── ui/
│   │       └── lazy-image.tsx          # 懒加载图片组件
│   ├── hooks/
│   │   ├── use-image-preload.ts        # 图片预加载 Hook
│   │   └── use-performance.ts          # 性能监控 Hook
│   ├── components/
│   │   └── performance-monitor.tsx     # 性能监控浮窗
│   └── lib/
│       └── performance.ts              # 性能监控库
├── deploy/
│   ├── nginx-site.conf                 # 站点配置模板
│   ├── docker-nginx.conf               # Docker 环境配置
│   └── README.md                       # 部署说明
└── scripts/
    ├── setup-nginx.sh                  # Nginx 安装脚本
    ├── analyze-build.ts                # 构建分析脚本
    ├── check-performance-budget.ts     # 性能预算检查
    └── performance-budget.json         # 预算配置
```

---

## 二、环境准备

### 2.1 服务器要求

| 配置项 | 最低要求 | 推荐配置 |
|--------|----------|----------|
| CPU | 2 核 | 4 核 |
| 内存 | 4 GB | 8 GB |
| 磁盘 | 20 GB SSD | 50 GB SSD |
| 带宽 | 5 Mbps | 10 Mbps |
| 系统 | Ubuntu 20.04+ | Ubuntu 22.04 LTS |

### 2.2 软件依赖

```bash
# 必需软件
- Node.js 18+ 
- Nginx 1.20+
- Git
- PM2 (可选，用于进程管理)

# 可选但推荐
- Docker 20+
- Docker Compose
```

### 2.3 域名和证书

- 已解析的域名（如 www.evalshare.com）
- SSL 证书（可使用 Let's Encrypt 免费证书）

---

## 三、构建部署

### 3.1 代码部署

```bash
# 1. 登录服务器
ssh user@your-server

# 2. 创建应用目录
sudo mkdir -p /var/www/evalshare
cd /var/www/evalshare
sudo chown -R $USER:$USER .

# 3. 克隆代码（或上传构建产物）
git clone https://github.com/your-repo/evalshare.git .

# 4. 安装依赖
npm ci --production

# 5. 复制环境变量
cp .env.example .env
# 编辑 .env 文件，配置生产环境变量
nano .env
```

### 3.2 环境变量配置

```bash
# .env 文件内容
NODE_ENV=production
VITE_API_URL=https://api.evalshare.com
VITE_BUNDLE_ANALYZE=false
VITE_CSS_LIGHTNING=true
VITE_ADVANCED_SPLITTING=true

# Sentry 错误监控（可选）
VITE_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx

# 分析工具
VITE_ANALYTICS_ID=your-analytics-id
```

### 3.3 构建应用

```bash
# 1. 标准构建
npm run build

# 2. 带分析的构建（查看优化效果）
npm run build:analyze

# 3. 检查性能预算
npm run perf:check

# 4. 构建产物将在 dist/ 目录
ls -la dist/
```

### 3.4 构建输出验证

```bash
# 检查关键文件
ls -la dist/assets/js/*.js | head -10
ls -la dist/assets/css/*.css

# 查看构建分析报告
cat dist/build-analysis.json | jq '.summary'

# 验证 Service Worker
ls -la dist/sw.js
```

---

## 四、Nginx 配置

### 4.1 快速安装配置（推荐）

```bash
# 1. 进入项目目录
cd /var/www/evalshare

# 2. 运行自动安装脚本
sudo bash scripts/setup-nginx.sh --all

# 脚本会执行：
# - 安装 Nginx
# - 安装 Brotli 模块
# - 复制优化配置
# - 测试配置
# - 启动服务
```

### 4.2 手动安装步骤

```bash
# 1. 安装 Nginx
sudo apt update
sudo apt install -y nginx

# 2. 安装 Brotli 模块（Ubuntu 22.04+）
sudo apt install -y nginx-extras

# 3. 复制配置文件
sudo cp nginx.conf /etc/nginx/nginx.conf
sudo cp deploy/nginx-site.conf /etc/nginx/sites-available/evalshare

# 4. 启用站点
sudo ln -sf /etc/nginx/sites-available/evalshare /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# 5. 创建 SSL 目录
sudo mkdir -p /etc/nginx/ssl

# 6. 测试配置
sudo nginx -t

# 7. 重启 Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 4.3 SSL 证书配置

```bash
# 使用 Let's Encrypt 免费证书
sudo apt install -y certbot python3-certbot-nginx

# 申请证书
sudo certbot --nginx -d www.evalshare.com -d evalshare.com

# 自动续期测试
sudo certbot renew --dry-run
```

### 4.4 配置验证

```bash
# 检查 Nginx 状态
sudo systemctl status nginx

# 测试配置文件语法
sudo nginx -t

# 查看错误日志
sudo tail -f /var/log/nginx/error.log

# 查看访问日志
sudo tail -f /var/log/nginx/access.log
```

---

## 五、性能验证

### 5.1 本地验证

```bash
# 1. 本地预览构建产物
npm run preview

# 2. 打开浏览器访问 http://localhost:4173

# 3. 使用 Lighthouse 测试（Chrome DevTools）
# - 打开 Chrome DevTools
# - 切换到 Lighthouse 标签
# - 选择 "Performance" 和 "Best Practices"
# - 点击 "Analyze page load"
```

### 5.2 线上验证

```bash
# 使用 PageSpeed Insights CLI
npm install -g psi

# 测试线上性能
psi https://www.evalshare.com --strategy=mobile
psi https://www.evalshare.com --strategy=desktop
```

### 5.3 预期性能指标

| 指标 | 目标值 | 优化后预期 |
|------|--------|------------|
| **Performance Score** | > 90 | 90-95 |
| **LCP** | < 2.5s | 1.5-2.0s |
| **INP** | < 200ms | 100-150ms |
| **CLS** | < 0.1 | 0.02-0.05 |
| **FCP** | < 1.8s | 1.0-1.5s |
| **TTFB** | < 600ms | 200-400ms |

### 5.4 压缩验证

```bash
# 验证 Gzip 压缩
curl -H "Accept-Encoding: gzip" -I https://www.evalshare.com/assets/js/main.js
# 应看到: content-encoding: gzip

# 验证 Brotli 压缩
curl -H "Accept-Encoding: br" -I https://www.evalshare.com/assets/js/main.js
# 应看到: content-encoding: br

# 比较压缩效果
curl -s https://www.evalshare.com/assets/js/main.js | wc -c
curl -s -H "Accept-Encoding: gzip" https://www.evalshare.com/assets/js/main.js | wc -c
curl -s -H "Accept-Encoding: br" https://www.evalshare.com/assets/js/main.js | wc -c
```

---

## 六、监控维护

### 6.1 性能监控

```bash
# 1. 查看性能监控数据（浏览器控制台）
# 打开网站，按 F12，在 Console 中查看 Web Vitals 数据

# 2. 实时性能监控（开发环境）
# 访问网站，右下角会显示性能监控浮窗

# 3. 查看 Sentry 错误监控
# 登录 Sentry 控制台查看实时错误
```

### 6.2 日志监控

```bash
# Nginx 日志分析
sudo tail -f /var/log/nginx/access.log | grep -v "health"

# 错误监控
sudo tail -f /var/log/nginx/error.log

# 系统资源监控
htop
```

### 6.3 定期维护任务

```bash
# 1. 日志轮转配置（自动）
# Nginx 默认已配置日志轮转

# 2. 定期清理旧构建（可选）
# 保留最近 5 个构建版本
ls -t dist-* | tail -n +6 | xargs rm -rf

# 3. SSL 证书续期检查
sudo certbot renew --dry-run

# 4. 系统更新
sudo apt update && sudo apt upgrade -y
```

### 6.4 性能预算检查

```bash
# 每次构建后检查性能预算
cd /var/www/evalshare
npm run perf:check

# CI 模式（用于自动化）
npm run perf:check:ci -- --build-dir ./dist
```

---

## 七、故障排查

### 7.1 常见问题

#### Q1: 构建失败
```bash
# 清除缓存重新构建
rm -rf node_modules dist
npm ci
npm run build
```

#### Q2: Nginx 启动失败
```bash
# 检查配置语法
sudo nginx -t

# 检查端口占用
sudo lsof -i :80
sudo lsof -i :443

# 查看详细错误
sudo journalctl -u nginx -n 50
```

#### Q3: 压缩不生效
```bash
# 检查 Nginx 模块
nginx -V 2>&1 | grep -o with-http_gzip_static_module
nginx -V 2>&1 | grep -o with-http_brotli_static_module

# 重新安装 Nginx with Brotli
sudo bash scripts/setup-nginx.sh --brotli
```

#### Q4: Service Worker 不工作
```bash
# 检查 SW 文件是否存在
curl -I https://www.evalshare.com/sw.js

# 检查 MIME 类型
curl -I https://www.evalshare.com/sw.js | grep content-type
# 应为: application/javascript

# 浏览器控制台查看注册状态
# 在 Console 中输入: navigator.serviceWorker.controller
```

### 7.2 性能问题排查

```bash
# 检查资源大小
curl -s https://www.evalshare.com/assets/js/main.js | wc -c

# 检查缓存头
curl -I https://www.evalshare.com/assets/js/main.js | grep cache-control

# 检查压缩
curl -H "Accept-Encoding: br" -I https://www.evalshare.com/assets/js/main.js
```

### 7.3 回滚方案

```bash
# 快速回滚到上一版本
# 假设保留了备份
cd /var/www/evalshare
sudo cp -r dist-backup-$(date -d '1 day ago' +%Y%m%d) dist
sudo systemctl reload nginx
```

---

## 八、Docker 部署（可选）

### 8.1 使用 Docker Compose

```bash
# 1. 构建镜像
docker-compose -f docker-compose.yml build

# 2. 启动服务
docker-compose up -d

# 3. 查看日志
docker-compose logs -f
```

### 8.2 Docker 配置说明

```yaml
# docker-compose.yml 已包含：
# - Nginx 服务（带 Brotli 压缩）
# - 前端静态文件服务
# - 自动 SSL 证书管理
# - 日志收集
```

---

## 九、完整部署检查清单

### 部署前检查

- [ ] 代码已合并到 main 分支
- [ ] 所有测试通过
- [ ] 环境变量已配置
- [ ] 性能预算检查通过

### 部署中检查

- [ ] 构建成功无错误
- [ ] 构建分析报告已生成
- [ ] 所有静态资源在 dist/ 目录
- [ ] Service Worker 文件存在

### 部署后检查

- [ ] 网站可以正常访问
- [ ] HTTPS 证书有效
- [ ] Gzip/Brotli 压缩生效
- [ ] 静态资源缓存头正确
- [ ] Service Worker 注册成功
- [ ] Lighthouse 评分 > 90
- [ ] 性能监控数据正常上报

---

## 十、联系支持

如有问题，请通过以下方式联系：

- 技术问题：查看 `scripts/README.md` 和 `deploy/README.md`
- 性能问题：运行 `npm run analyze` 查看详细报告
- 紧急回滚：执行 `sudo systemctl stop nginx` 暂停服务

---

**🎉 恭喜！EvalShare 网站已优化完成并准备上线！**

预计性能提升：**50-70% 加载速度提升**

预估 Lighthouse 评分：**90-95 分**
