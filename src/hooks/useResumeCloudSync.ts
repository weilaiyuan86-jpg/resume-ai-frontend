/**
 * 简历云端同步 Hook
 * Resume Cloud Sync Hook
 * 
 * 实现本地与云端简历草稿的自动同步
 */

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

interface ResumeData {
  personalInfo: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    summary: string;
  };
  experience: Array<{
    id: string;
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    description: string;
  }>;
  education: Array<{
    id: string;
    school: string;
    degree: string;
    field: string;
    graduationDate: string;
    gpa?: string;
  }>;
  skills: string[];
}

interface SyncStatus {
  isSyncing: boolean;
  lastSyncAt: Date | null;
  syncError: string | null;
  isCloudAvailable: boolean;
}

export function useResumeCloudSync(resumeData: ResumeData, isLoggedIn: boolean) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isSyncing: false,
    lastSyncAt: null,
    syncError: null,
    isCloudAvailable: false,
  });

  // 获取云端草稿
  const getCloudDraft = useCallback(async () => {
    if (!isLoggedIn) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/resume/draft/get`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) return null;

      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('获取云端草稿失败:', error);
      return null;
    }
  }, [isLoggedIn]);

  // 保存到云端
  const saveToCloud = useCallback(async (data: ResumeData, autoSave = true) => {
    if (!isLoggedIn) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/resume/draft/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          resumeData: data,
          autoSave,
        }),
      });

      if (!response.ok) return false;

      const result = await response.json();
      
      setSyncStatus(prev => ({
        ...prev,
        lastSyncAt: new Date(),
        isCloudAvailable: true,
        syncError: null,
      }));

      return result.success;
    } catch (error) {
      console.error('保存到云端失败:', error);
      setSyncStatus(prev => ({
        ...prev,
        isCloudAvailable: false,
        syncError: error instanceof Error ? error.message : '保存失败',
      }));
      return false;
    }
  }, [isLoggedIn]);

  // 同步本地和云端
  const syncWithCloud = useCallback(async (
    localData: ResumeData,
    localUpdatedAt: string,
    conflictResolution: 'local' | 'cloud' | 'newer' = 'newer'
  ) => {
    if (!isLoggedIn) return localData;

    try {
      setSyncStatus(prev => ({ ...prev, isSyncing: true }));

      const response = await fetch(`${API_BASE_URL}/resume/draft/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          localData,
          cloudUpdatedAt: localUpdatedAt,
          conflictResolution,
        }),
      });

      if (!response.ok) return localData;

      const result = await response.json();
      
      if (result.action === 'use_cloud' && result.data) {
        toast.success('已使用云端数据');
        return result.data;
      } else if (result.action === 'use_local') {
        toast.success('已同步到云端');
        return localData;
      } else if (result.action === 'need_choice') {
        // 需要用户手动选择
        toast.info('检测到数据冲突，请在本地和云端数据中选择');
        return localData; // 暂时使用本地数据
      }

      return localData;
    } catch (error) {
      console.error('同步失败:', error);
      return localData;
    } finally {
      setSyncStatus(prev => ({ ...prev, isSyncing: false }));
    }
  }, [isLoggedIn]);

  // 删除云端草稿
  const deleteCloudDraft = useCallback(async () => {
    if (!isLoggedIn) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/resume/draft/delete`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) return false;

      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('删除云端草稿失败:', error);
      return false;
    }
  }, [isLoggedIn]);

  // 初始化：检查云端是否有草稿
  useEffect(() => {
    const initSync = async () => {
      if (!isLoggedIn) return;

      try {
        const cloudDraft = await getCloudDraft();
        if (cloudDraft) {
          setSyncStatus(prev => ({
            ...prev,
            lastSyncAt: new Date(cloudDraft.updatedAt),
            isCloudAvailable: true,
          }));
        }
      } catch (error) {
        console.error('初始化同步失败:', error);
      }
    };

    initSync();
  }, [isLoggedIn, getCloudDraft]);

  // 自动保存到云端（防抖）
  useEffect(() => {
    const timeoutId = setTimeout(async () => {
      if (isLoggedIn && syncStatus.isCloudAvailable) {
        await saveToCloud(resumeData, true);
      }
    }, 2000); // 2 秒防抖

    return () => clearTimeout(timeoutId);
  }, [resumeData, isLoggedIn, syncStatus.isCloudAvailable, saveToCloud]);

  return {
    // 状态
    syncStatus,
    
    // 方法
    getCloudDraft,
    saveToCloud,
    syncWithCloud,
    deleteCloudDraft,
    
    // 工具函数
    isCloudSyncEnabled: isLoggedIn && syncStatus.isCloudAvailable,
    lastSyncAt: syncStatus.lastSyncAt,
    isSyncing: syncStatus.isSyncing,
  };
}

export default useResumeCloudSync;
