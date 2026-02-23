/**
 * 后台管理 - 更新日志管理页面
 * Admin Changelog Management Page
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { GitCommit, Calendar, Tag, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface ChangelogEntry {
  version: string;
  date: string;
  description: string;
  type: 'feature' | 'fix' | 'improvement' | 'docs' | 'chore';
  author: string;
}

export default function AdminChangelogManagement() {
  const [changelog, setChangelog] = useState<ChangelogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [version, setVersion] = useState('');

  // 表单状态
  const [formData, setFormData] = useState({
    description: '',
    type: 'feature' as ChangelogEntry['type'],
    author: 'admin',
  });

  useEffect(() => {
    fetchChangelog();
    fetchVersion();
  }, []);

  const fetchChangelog = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/changelog?limit=100');
      const result = await response.json();
      if (result.success) {
        setChangelog(result.data.changelog);
      }
    } catch (error) {
      console.error('Failed to fetch changelog:', error);
      toast.error('获取更新日志失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchVersion = async () => {
    try {
      const response = await fetch('/api/changelog/version');
      const result = await response.json();
      if (result.success) {
        setVersion(result.data.version);
      }
    } catch (error) {
      console.error('Failed to fetch version:', error);
    }
  };

  const handleAdd = async () => {
    if (!formData.description.trim()) {
      toast.error('请填写更新内容');
      return;
    }

    try {
      const response = await fetch('/api/changelog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (result.success) {
        toast.success('更新记录已添加');
        setShowAddDialog(false);
        setFormData({ description: '', type: 'feature', author: 'admin' });
        fetchChangelog();
        fetchVersion();
      } else {
        toast.error('添加失败');
      }
    } catch (error) {
      console.error('Failed to add changelog:', error);
      toast.error('添加失败');
    }
  };

  const handleDelete = async (index: number) => {
    if (!confirm('确定要删除这条更新记录吗？')) {
      return;
    }

    try {
      // 读取当前日志
      const updatedChangelog = [...changelog];
      updatedChangelog.splice(index, 1);

      // 更新到后端
      const response = await fetch('/api/changelog', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ changelog: updatedChangelog }),
      });

      const result = await response.json();
      if (result.success) {
        toast.success('删除成功');
        setChangelog(updatedChangelog);
      } else {
        toast.error('删除失败');
      }
    } catch (error) {
      console.error('Failed to delete changelog:', error);
      toast.error('删除失败');
    }
  };

  const getTypeBadge = (type: string) => {
    const typeConfig: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
      feature: { label: '功能', variant: 'default' },
      fix: { label: '修复', variant: 'destructive' },
      improvement: { label: '优化', variant: 'secondary' },
      docs: { label: '文档', variant: 'outline' },
      chore: { label: '其他', variant: 'outline' },
    };

    const config = typeConfig[type] || { label: type, variant: 'outline' as const };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">更新日志管理</h2>
          <p className="text-muted-foreground">
            管理系统更新日志，当前版本：<Badge variant="outline">v{version}</Badge>
          </p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              添加更新记录
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>添加更新记录</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">更新内容</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="描述本次更新的内容..."
                  className="min-h-[100px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">更新类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as ChangelogEntry['type'] })}
                  className="w-full p-2 border rounded"
                >
                  <option value="feature">功能</option>
                  <option value="fix">修复</option>
                  <option value="improvement">优化</option>
                  <option value="docs">文档</option>
                  <option value="chore">其他</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">作者</label>
                <Input
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="admin"
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAdd} className="flex-1">
                  添加
                </Button>
                <Button variant="outline" onClick={() => setShowAddDialog(false)} className="flex-1">
                  取消
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Changelog List */}
      {loading ? (
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      ) : changelog.length > 0 ? (
        <ScrollArea className="h-[600px]">
          <div className="space-y-4">
            {changelog.map((entry, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GitCommit className="w-4 h-4 text-muted-foreground" />
                      <CardTitle className="text-lg">v{entry.version}</CardTitle>
                      {getTypeBadge(entry.type)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {formatDate(entry.date)}
                      </div>
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-2">
                    <Tag className="w-3 h-3" />
                    by {entry.author}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground whitespace-pre-line">
                    {entry.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      ) : (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            暂无更新记录
          </CardContent>
        </Card>
      )}

      {/* Auto Sync Info */}
      <Card>
        <CardHeader>
          <CardTitle>自动同步</CardTitle>
          <CardDescription>
            系统会自动监听 Git 提交并生成更新日志
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>自动监听已启用</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            监听目录：src/pages, src/components, src/hooks, backend/src/api
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
