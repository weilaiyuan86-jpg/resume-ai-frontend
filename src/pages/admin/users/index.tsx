/**
 * 用户管理页面
 * User Management Page
 */

import { useEffect, useState, useCallback } from 'react';
import { 
  Users, Search, MoreHorizontal, Shield, Eye,
  ChevronLeft, ChevronRight, RefreshCw, Download, Key,
  Gift, Edit3, Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { useUserStore } from '@/stores/admin/users';
import type { AdminUser, AdminUserEntitlements } from '@/lib/api';
import { adminApi } from '@/lib/api';
import { usePermission, Permission } from '@/hooks/usePermission';

const ROLE_LABELS = {
  super_admin: { label: '超级管理员', color: 'bg-red-100 text-red-700' },
  admin: { label: '管理员', color: 'bg-blue-100 text-blue-700' },
  viewer: { label: '只读', color: 'bg-gray-100 text-gray-700' },
  user: { label: '普通用户', color: 'bg-green-100 text-green-700' },
};

const STATUS_LABELS = {
  active: { label: '正常', color: 'bg-green-100 text-green-700' },
  inactive: { label: '未激活', color: 'bg-yellow-100 text-yellow-700' },
  banned: { label: '已封禁', color: 'bg-red-100 text-red-700' },
};

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [userEntitlements, setUserEntitlements] = useState<AdminUserEntitlements | null>(null);
  const [entitlementsLoading, setEntitlementsLoading] = useState(false);
  const [entitlementsError, setEntitlementsError] = useState<string | null>(null);
  
  // 权益调整弹窗状态
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [adjustType, setAdjustType] = useState<'plan' | 'entitlement' | 'bonus'>('plan');
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'career'>('free');
  const [planExpiresAt, setPlanExpiresAt] = useState('');
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);
  
  // 单项权益调整
  const [entitlementAdjustments, setEntitlementAdjustments] = useState<Record<string, number>>({});

  const {
    users,
    pagination,
    loading,
    fetchUsers,
    updateUserRole,
    deleteUser
  } = useUserStore();

  const { hasPermission, isSuperAdmin } = usePermission();
  const canEdit = hasPermission(Permission.USERS_EDIT);
  const canDelete = hasPermission(Permission.USERS_DELETE);
  const canResetPassword = hasPermission(Permission.USERS_EDIT);
  const canAdjustEntitlements = isSuperAdmin; // 仅超级管理员可调整权益

  const loadUsers = useCallback(() => {
    fetchUsers({
      page: pagination.page,
      limit: pagination.limit,
      search: searchQuery,
      role: roleFilter === 'all' ? undefined : roleFilter,
      status: statusFilter === 'all' ? undefined : statusFilter,
    });
  }, [fetchUsers, pagination.page, pagination.limit, searchQuery, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'users') return;
      loadUsers();
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [loadUsers]);

  const handleRoleChange = async (newRole: AdminUser['role']) => {
    if (!selectedUser) return;
    
    try {
      await updateUserRole(selectedUser.id, newRole);
      toast.success(
        `已将 ${selectedUser.name} 设置为 ${
          ROLE_LABELS[newRole as keyof typeof ROLE_LABELS]?.label || newRole
        }`,
      );
      setIsRoleDialogOpen(false);
    } catch {
      toast.error('更新角色失败');
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    
    try {
      await deleteUser(selectedUser.id);
      toast.success('用户已删除');
      setIsDeleteDialogOpen(false);
    } catch {
      toast.error('删除失败');
    }
  };

  const handleViewDetails = (user: AdminUser) => {
    setSelectedUser(user);
    setIsViewDialogOpen(true);
    setUserEntitlements(null);
    setEntitlementsError(null);
    setEntitlementsLoading(true);

    adminApi
      .getUserEntitlements(user.id)
      .then((res) => {
        setUserEntitlements(res.entitlements);
      })
      .catch((error) => {
        setEntitlementsError(
          error instanceof Error ? error.message : '获取会员权益失败'
        );
      })
      .finally(() => {
        setEntitlementsLoading(false);
      });
  };

  const handleExport = () => {
    const csv = [
      ['ID', '姓名', '邮箱', '角色', '状态', '注册时间'].join(','),
      ...users.map(u => [
        u.id,
        u.name,
        u.email,
        u.role,
        u.status,
        u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    toast.success('用户数据已导出');
  };

  const handleResetPassword = async () => {
    if (!selectedUser) return;
    if (!newPassword || newPassword.length < 8) {
      toast.error('密码长度至少需要 8 位');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }

    setPasswordSaving(true);
    try {
      await adminApi.resetUserPassword(selectedUser.id, newPassword);
      toast.success('用户密码已更新');
      setIsPasswordDialogOpen(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '重置密码失败';
      toast.error(message);
    } finally {
      setPasswordSaving(false);
    }
  };

  // 打开权益调整弹窗
  const openAdjustDialog = (type: 'plan' | 'entitlement' | 'bonus') => {
    setAdjustType(type);
    const planType = userEntitlements?.planType;
    setSelectedPlan(planType === 'pro' || planType === 'career' ? planType : 'free');
    setPlanExpiresAt(userEntitlements?.planExpiresAt?.slice(0, 16) || '');
    setAdjustReason('');
    
    // 初始化单项权益调整值
    if (type === 'entitlement' && userEntitlements?.entitlements) {
      const initial: Record<string, number> = {};
      Object.entries(userEntitlements.entitlements).forEach(([key, value]) => {
        initial[key] = value.limit;
      });
      setEntitlementAdjustments(initial);
    }
    
    setIsAdjustDialogOpen(true);
  };

  // 处理套餐升级/降级
  const handlePlanUpgrade = async () => {
    if (!selectedUser) return;
    
    setAdjustLoading(true);
    try {
      const res = await adminApi.upgradeUserPlan(selectedUser.id, {
        planType: selectedPlan,
        expiresAt: planExpiresAt || undefined,
        reason: adjustReason,
      });
      
      toast.success(res.message || '套餐调整成功');
      setUserEntitlements(res.data);
      setIsAdjustDialogOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '调整套餐失败';
      toast.error(message);
    } finally {
      setAdjustLoading(false);
    }
  };

  // 处理单项权益调整
  const handleEntitlementAdjust = async () => {
    if (!selectedUser) return;
    
    const adjustments = Object.entries(entitlementAdjustments)
      .filter(([, limit]) => typeof limit === 'number')
      .map(([key, limit]) => ({ key, limit }));
    
    if (adjustments.length === 0) {
      toast.error('请至少调整一项权益');
      return;
    }
    
    setAdjustLoading(true);
    try {
      const res = await adminApi.adjustUserEntitlements(selectedUser.id, {
        adjustments,
        expiresAt: planExpiresAt || undefined,
        reason: adjustReason,
      });
      
      toast.success(res.message || '权益调整成功');
      setUserEntitlements(res.data);
      setIsAdjustDialogOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '调整权益失败';
      toast.error(message);
    } finally {
      setAdjustLoading(false);
    }
  };

  // 处理添加奖励额度
  const handleAddBonus = async () => {
    if (!selectedUser) return;
    
    const bonus: Record<string, number> = {};
    Object.entries(entitlementAdjustments).forEach(([key, value]) => {
      if (value > 0) {
        bonus[key] = value;
      }
    });
    
    if (Object.keys(bonus).length === 0) {
      toast.error('请至少添加一项奖励额度');
      return;
    }
    
    setAdjustLoading(true);
    try {
      const res = await adminApi.addUserBonus(selectedUser.id, {
        bonus,
        expiresAt: planExpiresAt || undefined,
        reason: adjustReason,
      });
      
      toast.success(res.message || '奖励添加成功');
      setUserEntitlements(res.data);
      setIsAdjustDialogOpen(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : '添加奖励失败';
      toast.error(message);
    } finally {
      setAdjustLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                用户管理
              </CardTitle>
              <CardDescription>
                共 {pagination.total} 位用户，管理用户角色和权限
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                导出
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadUsers}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* 筛选栏 */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索用户姓名或邮箱..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="角色筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部角色</SelectItem>
                <SelectItem value="super_admin">超级管理员</SelectItem>
                <SelectItem value="admin">管理员</SelectItem>
                <SelectItem value="viewer">只读</SelectItem>
                <SelectItem value="user">普通用户</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">正常</SelectItem>
                <SelectItem value="inactive">未激活</SelectItem>
                <SelectItem value="banned">已封禁</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 用户列表 */}
          <div className="border rounded-lg">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 text-sm font-medium">用户</th>
                  <th className="text-left p-3 text-sm font-medium">角色</th>
                  <th className="text-left p-3 text-sm font-medium">状态</th>
                  <th className="text-left p-3 text-sm font-medium">注册时间</th>
                  <th className="text-right p-3 text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  // 加载骨架屏
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td className="p-3"><div className="h-10 bg-muted rounded animate-pulse" /></td>
                      <td className="p-3"><div className="h-6 w-16 bg-muted rounded animate-pulse" /></td>
                      <td className="p-3"><div className="h-6 w-12 bg-muted rounded animate-pulse" /></td>
                      <td className="p-3"><div className="h-4 w-24 bg-muted rounded animate-pulse" /></td>
                      <td className="p-3"><div className="h-8 w-8 bg-muted rounded animate-pulse ml-auto" /></td>
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                      <p>暂无用户数据</p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-primary/10">
                              {user.name?.slice(0, 2) || user.email?.slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{user.name || '未命名'}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge 
                          variant="secondary"
                          className={ROLE_LABELS[user.role as keyof typeof ROLE_LABELS]?.color || ''}
                        >
                          {ROLE_LABELS[user.role as keyof typeof ROLE_LABELS]?.label || user.role}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <Badge 
                          variant="outline"
                          className={STATUS_LABELS[user.status as keyof typeof STATUS_LABELS]?.color || ''}
                        >
                          {STATUS_LABELS[user.status as keyof typeof STATUS_LABELS]?.label || user.status}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : ''}
                      </td>
                      <td className="p-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setSelectedUser(user); setIsRoleDialogOpen(true); }} disabled={!canEdit}>
                              <Shield className="h-4 w-4 mr-2" />
                              修改角色
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedUser(user);
                                setNewPassword('');
                                setConfirmPassword('');
                                setIsPasswordDialogOpen(true);
                              }}
                              disabled={!canResetPassword}
                            >
                              <Key className="h-4 w-4 mr-2" />
                              修改密码
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleViewDetails(user)}>
                              <Eye className="h-4 w-4 mr-2" />
                              查看详情
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => { setSelectedUser(user); setIsDeleteDialogOpen(true); }}
                              disabled={!canDelete}
                            >
                              删除用户
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* 分页 */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-muted-foreground">
              第 {pagination.page} 页，共 {Math.ceil(pagination.total / pagination.limit)} 页
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1 || loading}
                onClick={() => useUserStore.getState().setPage(pagination.page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= Math.ceil(pagination.total / pagination.limit) || loading}
                onClick={() => useUserStore.getState().setPage(pagination.page + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 修改角色对话框 */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>修改用户角色</DialogTitle>
            <DialogDescription>
              为 {selectedUser?.name} ({selectedUser?.email}) 设置新角色
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            {Object.entries(ROLE_LABELS).map(([role, config]) => (
              <Button
                key={role}
                variant={selectedUser?.role === role ? 'default' : 'outline'}
                className="justify-start"
                onClick={() => handleRoleChange(role as AdminUser['role'])}
              >
                <Shield className="h-4 w-4 mr-2" />
                {config.label}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* 查看详情对话框 */}
      <Dialog
        open={isViewDialogOpen}
        onOpenChange={(open) => {
          setIsViewDialogOpen(open);
          if (!open) {
            setUserEntitlements(null);
            setEntitlementsError(null);
            setEntitlementsLoading(false);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              用户详情
            </DialogTitle>
            <DialogDescription>
              {selectedUser?.name} 的详细信息
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              {/* 基本信息 */}
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-lg bg-primary/10">
                    {selectedUser.name?.slice(0, 2) || selectedUser.email?.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-lg font-semibold">{selectedUser.name || '未命名'}</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  <Badge className="mt-1">
                    {ROLE_LABELS[selectedUser.role as keyof typeof ROLE_LABELS]?.label || selectedUser.role}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* 详细信息 */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">用户 ID</p>
                  <p className="font-mono">{selectedUser.id}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">状态</p>
                  <Badge variant={selectedUser.status === 'active' ? 'default' : 'secondary'}>
                    {STATUS_LABELS[selectedUser.status as keyof typeof STATUS_LABELS]?.label || selectedUser.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">注册时间</p>
                  <p>{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">最后登录</p>
                  <p>{selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString() : '从未登录'}</p>
                </div>
              </div>

              <Separator />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">会员权益</h4>
                  {canAdjustEntitlements && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" disabled={entitlementsLoading || !userEntitlements}>
                          <Edit3 className="h-4 w-4 mr-1" />
                          调整权益
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openAdjustDialog('plan')}>
                          <Zap className="h-4 w-4 mr-2" />
                          切换套餐
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openAdjustDialog('entitlement')} disabled={!userEntitlements}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          调整单项权益
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openAdjustDialog('bonus')} disabled={!userEntitlements}>
                          <Gift className="h-4 w-4 mr-2" />
                          添加奖励额度
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
                {entitlementsLoading ? (
                  <div className="h-20 bg-muted rounded animate-pulse" />
                ) : entitlementsError ? (
                  <p className="text-sm text-red-600">{entitlementsError}</p>
                ) : !userEntitlements ? (
                  <p className="text-sm text-muted-foreground">暂无会员权益记录</p>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">会员等级</p>
                        <p className="font-medium">
                          {userEntitlements.planType === 'career'
                            ? '求职加速版'
                            : userEntitlements.planType === 'pro'
                            ? '专业版'
                            : '免费版'}
                        </p>
                      </div>
                      {userEntitlements.planExpiresAt && (
                        <div>
                          <p className="text-muted-foreground">到期时间</p>
                          <p>
                            {new Date(userEntitlements.planExpiresAt).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                    {userEntitlements.entitlements &&
                      Object.keys(userEntitlements.entitlements).length > 0 && (
                        <div className="border rounded-lg p-3 text-xs space-y-1 max-h-48 overflow-auto">
                          {Object.entries(userEntitlements.entitlements).map(
                            ([key, value]) => (
                              <div
                                key={key}
                                className="flex items-center justify-between"
                              >
                                <span>{value.name || key}</span>
                                <span className="text-muted-foreground">
                                  {value.limit === -1
                                    ? '不限'
                                    : `${value.limit}${value.unit || ''}`}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </div>
                )}
              </div>

              <Separator />

              {/* 统计信息 */}
              <div>
                <h4 className="font-semibold mb-3">使用统计</h4>
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-2xl font-bold">0</p>
                      <p className="text-xs text-muted-foreground">简历数量</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-2xl font-bold">0</p>
                      <p className="text-xs text-muted-foreground">ATS 检测</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-2xl font-bold">0</p>
                      <p className="text-xs text-muted-foreground">订单数</p>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                  关闭
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 修改密码对话框 */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>修改用户密码</DialogTitle>
            <DialogDescription>
              为 {selectedUser?.name || selectedUser?.email} 设置新登录密码
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>新密码</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少 8 位，建议包含字母和数字"
              />
            </div>
            <div className="space-y-2">
              <Label>确认新密码</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入新密码"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsPasswordDialogOpen(false);
                setNewPassword('');
                setConfirmPassword('');
              }}
            >
              取消
            </Button>
            <Button onClick={handleResetPassword} disabled={passwordSaving || !canResetPassword}>
              {passwordSaving ? '保存中...' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除用户 {selectedUser?.name} 吗？此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 权益调整弹窗 */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {adjustType === 'plan' && <Zap className="h-5 w-5" />}
              {adjustType === 'entitlement' && <Edit3 className="h-5 w-5" />}
              {adjustType === 'bonus' && <Gift className="h-5 w-5" />}
              {adjustType === 'plan' && '切换套餐'}
              {adjustType === 'entitlement' && '调整权益额度'}
              {adjustType === 'bonus' && '添加奖励额度'}
            </DialogTitle>
            <DialogDescription>
              为 {selectedUser?.name} ({selectedUser?.email}) 调整会员权益
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* 套餐选择 */}
            {adjustType === 'plan' && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>选择套餐</Label>
                  <Select value={selectedPlan} onValueChange={(v) => setSelectedPlan(v as 'free' | 'pro' | 'career')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="free">免费版</SelectItem>
                      <SelectItem value="pro">专业版</SelectItem>
                      <SelectItem value="career">求职加速版</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>到期时间（可选）</Label>
                  <Input
                    type="datetime-local"
                    value={planExpiresAt}
                    onChange={(e) => setPlanExpiresAt(e.target.value)}
                    placeholder="不填则永久有效"
                  />
                  <p className="text-xs text-muted-foreground">留空表示永久有效</p>
                </div>
              </div>
            )}

            {/* 单项权益调整 */}
            {adjustType === 'entitlement' && userEntitlements?.entitlements && (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                <p className="text-sm text-muted-foreground">调整各项权益的使用额度（-1 表示不限）</p>
                {Object.entries(userEntitlements.entitlements).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <Label className="flex-1 text-sm">
                      {value.name || key}
                      <span className="text-xs text-muted-foreground ml-1">({value.unit || '次'})</span>
                    </Label>
                    <Input
                      type="number"
                      className="w-24"
                      value={entitlementAdjustments[key] ?? value.limit}
                      onChange={(e) => setEntitlementAdjustments(prev => ({
                        ...prev,
                        [key]: parseInt(e.target.value) || 0
                      }))}
                    />
                  </div>
                ))}
                <div className="space-y-2 pt-2">
                  <Label>到期时间（可选）</Label>
                  <Input
                    type="datetime-local"
                    value={planExpiresAt}
                    onChange={(e) => setPlanExpiresAt(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* 奖励额度 */}
            {adjustType === 'bonus' && userEntitlements?.entitlements && (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                <p className="text-sm text-muted-foreground">为各项权益添加奖励额度（在当前基础上增加）</p>
                {Object.entries(userEntitlements.entitlements)
                  .filter(([, value]) => value.limit !== -1) // 排除无限额度
                  .map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <Label className="flex-1 text-sm">
                      {value.name || key}
                      <span className="text-xs text-muted-foreground ml-1">
                        当前: {value.limit}{value.unit || '次'}
                      </span>
                    </Label>
                    <Input
                      type="number"
                      className="w-24"
                      min={0}
                      placeholder="增加"
                      value={entitlementAdjustments[key] || ''}
                      onChange={(e) => setEntitlementAdjustments(prev => ({
                        ...prev,
                        [key]: parseInt(e.target.value) || 0
                      }))}
                    />
                  </div>
                ))}
                <div className="space-y-2 pt-2">
                  <Label>奖励过期时间（可选）</Label>
                  <Input
                    type="datetime-local"
                    value={planExpiresAt}
                    onChange={(e) => setPlanExpiresAt(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* 调整原因 */}
            <div className="space-y-2">
              <Label>调整原因（可选）</Label>
              <Input
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="例如：客服补偿、活动奖励、Bug修复..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
              取消
            </Button>
            <Button 
              onClick={
                adjustType === 'plan' 
                  ? handlePlanUpgrade 
                  : adjustType === 'entitlement' 
                    ? handleEntitlementAdjust 
                    : handleAddBonus
              } 
              disabled={adjustLoading}
            >
              {adjustLoading ? '处理中...' : '确认调整'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
