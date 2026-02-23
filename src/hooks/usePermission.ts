/**
 * 权限控制 Hook
 * Permission Control Hook
 */

import { useAuth } from '@/contexts/auth-core';

export enum Permission {
  // 用户管理
  USERS_VIEW = 'users:view',
  USERS_EDIT = 'users:edit',
  USERS_DELETE = 'users:delete',
  
  // 权益管理（仅超级管理员）
  ENTITLEMENTS_MANAGE = 'entitlements:manage',
  
  // 内容管理
  CONTENT_VIEW = 'content:view',
  CONTENT_EDIT = 'content:edit',
  CONTENT_DELETE = 'content:delete',
  CONTENT_PUBLISH = 'content:publish',
  
  // 关键词研究
  KEYWORDS_VIEW = 'keywords:view',
  KEYWORDS_EDIT = 'keywords:edit',
  
  // 设置
  SETTINGS_VIEW = 'settings:view',
  SETTINGS_EDIT = 'settings:edit',
  
  // AI 配置
  AI_CONFIG_VIEW = 'ai:view',
  AI_CONFIG_EDIT = 'ai:edit',
  
  // 支付配置
  PAYMENT_VIEW = 'payment:view',
  PAYMENT_EDIT = 'payment:edit',
}

// 角色权限映射
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  super_admin: Object.values(Permission),
  
  admin: [
    Permission.USERS_VIEW,
    Permission.USERS_EDIT,
    Permission.CONTENT_VIEW,
    Permission.CONTENT_EDIT,
    Permission.CONTENT_DELETE,
    Permission.CONTENT_PUBLISH,
    Permission.KEYWORDS_VIEW,
    Permission.KEYWORDS_EDIT,
    Permission.SETTINGS_VIEW,
    Permission.SETTINGS_EDIT,
    Permission.AI_CONFIG_VIEW,
    Permission.AI_CONFIG_EDIT,
    Permission.PAYMENT_VIEW,
    Permission.PAYMENT_EDIT,
  ],
  
  editor: [
    Permission.CONTENT_VIEW,
    Permission.CONTENT_EDIT,
    Permission.CONTENT_PUBLISH,
    Permission.KEYWORDS_VIEW,
    Permission.KEYWORDS_EDIT,
  ],
  
  viewer: [
    Permission.USERS_VIEW,
    Permission.CONTENT_VIEW,
    Permission.KEYWORDS_VIEW,
    Permission.SETTINGS_VIEW,
    Permission.AI_CONFIG_VIEW,
    Permission.PAYMENT_VIEW,
  ],
  
  user: [],
};

export function usePermission() {
  const { user } = useAuth();
  const role = user?.role || 'user';
  
  const hasPermission = (permission: Permission): boolean => {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
  };
  
  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(p => hasPermission(p));
  };
  
  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(p => hasPermission(p));
  };
  
  return {
    role,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isSuperAdmin: role === 'super_admin',
    isAdmin: role === 'admin' || role === 'super_admin',
  };
}

// 路由权限配置
export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  '/admin/dashboard': [Permission.USERS_VIEW, Permission.CONTENT_VIEW],
  '/admin/users': [Permission.USERS_VIEW],
  '/admin/content': [Permission.CONTENT_VIEW],
  '/admin/keywords': [Permission.KEYWORDS_VIEW],
  '/admin/payments': [Permission.PAYMENT_VIEW],
  '/admin/ai': [Permission.AI_CONFIG_VIEW],
  '/admin/settings': [Permission.SETTINGS_VIEW],
};
