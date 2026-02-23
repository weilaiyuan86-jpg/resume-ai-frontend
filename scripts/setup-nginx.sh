#!/bin/bash
# ============================================
# EvalShare - Nginx 安装和配置脚本
# 
# 功能：
#   1. 安装 Nginx
#   2. 安装/配置 Brotli 模块
#   3. 复制配置文件
#   4. 测试配置
#   5. 重启服务
#
# 支持系统：Ubuntu/Debian, CentOS/RHEL, Alpine
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检测操作系统
detect_os() {
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS=$ID
        VERSION=$VERSION_ID
    elif [ -f /etc/redhat-release ]; then
        OS="centos"
    elif [ -f /etc/alpine-release ]; then
        OS="alpine"
    else
        log_error "无法检测操作系统"
        exit 1
    fi
    log_info "检测到操作系统: $OS $VERSION"
}

# 检查 root 权限
check_root() {
    if [ "$EUID" -ne 0 ]; then
        log_error "请使用 root 权限运行此脚本"
        exit 1
    fi
}

# 安装 Nginx - Ubuntu/Debian
install_nginx_debian() {
    log_info "正在安装 Nginx (Debian/Ubuntu)..."
    
    # 更新包列表
    apt-get update
    
    # 安装依赖
    apt-get install -y curl gnupg2 ca-certificates lsb-release ubuntu-keyring
    
    # 导入官方 Nginx 签名密钥
    curl https://nginx.org/keys/nginx_signing.key | gpg --dearmor \
        | tee /usr/share/keyrings/nginx-archive-keyring.gpg >/dev/null
    
    # 验证密钥
    gpg --dry-run --quiet --no-keyring --import --import-options import-show \
        /usr/share/keyrings/nginx-archive-keyring.gpg
    
    # 添加 Nginx 仓库
    echo "deb [signed-by=/usr/share/keyrings/nginx-archive-keyring.gpg] \
        http://nginx.org/packages/mainline/ubuntu $(lsb_release -cs) nginx" \
        | tee /etc/apt/sources.list.d/nginx.list
    
    # 更新并安装
    apt-get update
    apt-get install -y nginx
    
    log_success "Nginx 安装完成"
}

# 安装 Nginx - CentOS/RHEL
install_nginx_rhel() {
    log_info "正在安装 Nginx (CentOS/RHEL)..."
    
    # 安装 EPEL 和依赖
    yum install -y epel-release yum-utils
    
    # 添加 Nginx 仓库
    cat > /etc/yum.repos.d/nginx.repo << 'EOF'
[nginx-stable]
name=nginx stable repo
baseurl=http://nginx.org/packages/centos/$releasever/$basearch/
gpgcheck=1
enabled=1
gpgkey=https://nginx.org/keys/nginx_signing.key
module_hotfixes=true
EOF
    
    # 安装 Nginx
    yum install -y nginx
    
    log_success "Nginx 安装完成"
}

# 安装 Nginx - Alpine
install_nginx_alpine() {
    log_info "正在安装 Nginx (Alpine)..."
    
    apk update
    apk add nginx
    
    log_success "Nginx 安装完成"
}

# 安装 Brotli 模块
install_brotli() {
    log_info "正在检查/安装 Brotli 模块..."
    
    case $OS in
        ubuntu|debian)
            # 检查是否已安装 brotli 模块
            if nginx -V 2>&1 | grep -q "brotli"; then
                log_success "Brotli 模块已安装"
                return
            fi
            
            log_warning "Brotli 模块未安装，尝试从源码编译..."
            
            # 安装编译依赖
            apt-get install -y git gcc make libpcre3-dev zlib1g-dev libssl-dev
            
            # 获取 Nginx 版本
            NGINX_VERSION=$(nginx -v 2>&1 | grep -oP 'nginx/\K[0-9.]+')
            log_info "Nginx 版本: $NGINX_VERSION"
            
            # 创建工作目录
            WORK_DIR="/tmp/nginx-brotli-build"
            mkdir -p $WORK_DIR
            cd $WORK_DIR
            
            # 下载 Nginx 源码
            curl -O "http://nginx.org/download/nginx-${NGINX_VERSION}.tar.gz"
            tar -xzf "nginx-${NGINX_VERSION}.tar.gz"
            
            # 下载 ngx_brotli
            git clone --recursive https://github.com/google/ngx_brotli.git
            
            # 获取 Nginx 编译参数
            NGINX_CONFIGURE=$(nginx -V 2>&1 | grep "configure arguments:" | sed 's/configure arguments: //')
            
            # 编译模块
            cd "nginx-${NGINX_VERSION}"
            eval "./configure $NGINX_CONFIGURE --add-dynamic-module=../ngx_brotli"
            make modules
            
            # 复制模块
            cp objs/ngx_http_brotli_filter_module.so /usr/lib/nginx/modules/ 2>/dev/null || \
            cp objs/ngx_http_brotli_filter_module.so /usr/share/nginx/modules/
            cp objs/ngx_http_brotli_static_module.so /usr/lib/nginx/modules/ 2>/dev/null || \
            cp objs/ngx_http_brotli_static_module.so /usr/share/nginx/modules/
            
            # 清理
            cd /
            rm -rf $WORK_DIR
            
            log_success "Brotli 模块编译安装完成"
            ;;
            
        centos|rhel|fedora)
            log_warning "请在 CentOS/RHEL 上手动编译 Brotli 模块"
            log_info "参考: https://github.com/google/ngx_brotli"
            ;;
            
        alpine)
            log_info "在 Alpine 上安装 brotli 模块..."
            apk add nginx-mod-http-brotli
            log_success "Brotli 模块安装完成"
            ;;
            
        *)
            log_warning "不支持的操作系统，跳过 Brotli 安装"
            ;;
    esac
}

# 备份现有配置
backup_config() {
    log_info "备份现有 Nginx 配置..."
    
    BACKUP_DIR="/etc/nginx/backup-$(date +%Y%m%d-%H%M%S)"
    mkdir -p $BACKUP_DIR
    
    if [ -d /etc/nginx/conf.d ]; then
        cp -r /etc/nginx/conf.d $BACKUP_DIR/ 2>/dev/null || true
    fi
    
    if [ -f /etc/nginx/nginx.conf ]; then
        cp /etc/nginx/nginx.conf $BACKUP_DIR/ 2>/dev/null || true
    fi
    
    if [ -d /etc/nginx/sites-enabled ]; then
        cp -r /etc/nginx/sites-enabled $BACKUP_DIR/ 2>/dev/null || true
    fi
    
    log_success "配置已备份到: $BACKUP_DIR"
}

# 创建目录结构
create_directories() {
    log_info "创建必要的目录结构..."
    
    # Nginx 配置目录
    mkdir -p /etc/nginx/conf.d
    mkdir -p /etc/nginx/sites-available
    mkdir -p /etc/nginx/sites-enabled
    mkdir -p /etc/nginx/ssl
    mkdir -p /etc/nginx/modules
    
    # 网站根目录
    mkdir -p /var/www/evalshare.com/html
    
    # 日志目录
    mkdir -p /var/log/nginx
    
    # Certbot 验证目录
    mkdir -p /var/www/certbot
    
    log_success "目录结构创建完成"
}

# 复制配置文件
copy_configs() {
    log_info "复制 Nginx 配置文件..."
    
    SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
    
    # 复制主配置文件
    if [ -f "$PROJECT_ROOT/nginx.conf" ]; then
        cp "$PROJECT_ROOT/nginx.conf" /etc/nginx/nginx.conf
        log_success "主配置文件已复制"
    else
        log_warning "未找到项目根目录的 nginx.conf，使用默认配置"
    fi
    
    # 复制站点配置模板
    if [ -f "$PROJECT_ROOT/deploy/nginx-site.conf" ]; then
        cp "$PROJECT_ROOT/deploy/nginx-site.conf" /etc/nginx/sites-available/evalshare.com
        log_success "站点配置模板已复制"
    fi
    
    log_success "配置文件复制完成"
}

# 创建符号链接
enable_site() {
    log_info "启用站点配置..."
    
    if [ -f /etc/nginx/sites-available/evalshare.com ]; then
        ln -sf /etc/nginx/sites-available/evalshare.com /etc/nginx/sites-enabled/
        log_success "站点已启用"
    fi
}

# 测试 Nginx 配置
test_nginx() {
    log_info "测试 Nginx 配置..."
    
    if nginx -t; then
        log_success "Nginx 配置测试通过"
        return 0
    else
        log_error "Nginx 配置测试失败"
        return 1
    fi
}

# 启动/重启 Nginx
restart_nginx() {
    log_info "重启 Nginx 服务..."
    
    # 检查配置是否有效
    if ! nginx -t; then
        log_error "配置无效，取消重启"
        return 1
    fi
    
    # 使用 systemd 或手动重启
    if command -v systemctl &> /dev/null; then
        systemctl restart nginx
        systemctl enable nginx
        log_success "Nginx 服务已重启并设置为开机自启"
    elif command -v service &> /dev/null; then
        service nginx restart
        log_success "Nginx 服务已重启"
    else
        nginx -s reload 2>/dev/null || nginx
        log_success "Nginx 已启动/重载"
    fi
}

# 检查 Nginx 状态
check_status() {
    log_info "检查 Nginx 状态..."
    
    if command -v systemctl &> /dev/null; then
        systemctl status nginx --no-pager
    elif command -v service &> /dev/null; then
        service nginx status
    else
        ps aux | grep nginx
    fi
}

# 显示帮助信息
show_help() {
    cat << EOF
Nginx 安装和配置脚本

用法: $0 [选项]

选项:
    -i, --install       安装 Nginx
    -b, --brotli        安装 Brotli 模块
    -c, --config        复制配置文件
    -t, --test          测试配置
    -r, --restart       重启 Nginx
    -a, --all           执行所有步骤
    -h, --help          显示帮助

示例:
    $0 --all            完整安装和配置
    $0 --install        仅安装 Nginx
    $0 --config --test  复制配置并测试
EOF
}

# 主函数
main() {
    # 解析参数
    DO_INSTALL=false
    DO_BROTLI=false
    DO_CONFIG=false
    DO_TEST=false
    DO_RESTART=false
    
    if [ $# -eq 0 ]; then
        show_help
        exit 0
    fi
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            -i|--install)
                DO_INSTALL=true
                shift
                ;;
            -b|--brotli)
                DO_BROTLI=true
                shift
                ;;
            -c|--config)
                DO_CONFIG=true
                shift
                ;;
            -t|--test)
                DO_TEST=true
                shift
                ;;
            -r|--restart)
                DO_RESTART=true
                shift
                ;;
            -a|--all)
                DO_INSTALL=true
                DO_BROTLI=true
                DO_CONFIG=true
                DO_TEST=true
                DO_RESTART=true
                shift
                ;;
            -h|--help)
                show_help
                exit 0
                ;;
            *)
                log_error "未知选项: $1"
                show_help
                exit 1
                ;;
        esac
    done
    
    # 检查 root 权限
    check_root
    
    # 检测操作系统
    detect_os
    
    # 安装 Nginx
    if [ "$DO_INSTALL" = true ]; then
        case $OS in
            ubuntu|debian)
                install_nginx_debian
                ;;
            centos|rhel|fedora)
                install_nginx_rhel
                ;;
            alpine)
                install_nginx_alpine
                ;;
            *)
                log_error "不支持的操作系统: $OS"
                exit 1
                ;;
        esac
    fi
    
    # 安装 Brotli
    if [ "$DO_BROTLI" = true ]; then
        install_brotli
    fi
    
    # 配置
    if [ "$DO_CONFIG" = true ]; then
        backup_config
        create_directories
        copy_configs
        enable_site
    fi
    
    # 测试
    if [ "$DO_TEST" = true ]; then
        test_nginx
    fi
    
    # 重启
    if [ "$DO_RESTART" = true ]; then
        restart_nginx
        check_status
    fi
    
    log_success "所有操作完成！"
    echo ""
    log_info "提示:"
    echo "  - 配置文件位置: /etc/nginx/nginx.conf"
    echo "  - 站点配置: /etc/nginx/sites-available/evalshare.com"
    echo "  - 日志位置: /var/log/nginx/"
    echo "  - 网站根目录: /var/www/evalshare.com/html"
    echo ""
    log_info "如需申请 SSL 证书，请运行:"
    echo "  certbot --nginx -d evalshare.com -d www.evalshare.com"
}

# 运行主函数
main "$@"
