/**
 * 更新日志页面组件
 * Changelog Page Component
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GitCommit, Calendar, Tag, Package } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface ChangelogEntry {
  version: string;
  date: string;
  description: string;
  type: string;
  author: string;
}

interface ChangelogData {
  changelog: ChangelogEntry[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function ChangelogPage() {
  const [changelog, setChangelog] = useState<ChangelogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState<string>('');

  useEffect(() => {
    const fetchChangelog = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/changelog?page=${page}&limit=10`);
        const result = await response.json();
        if (result.success) {
          setChangelog(result.data);
        }
      } catch (error) {
        console.error('Failed to fetch changelog:', error);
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

    fetchChangelog();
    fetchVersion();
  }, [page]);

  const getTypeBadge = (type: string) => {
    const typeConfig: Record<string, { label: string; variant: string }> = {
      feature: { label: '功能', variant: 'default' },
      fix: { label: '修复', variant: 'destructive' },
      improvement: { label: '优化', variant: 'secondary' },
      docs: { label: '文档', variant: 'outline' },
      chore: { label: '其他', variant: 'outline' },
    };

    const config = typeConfig[type] || { label: type, variant: 'outline' };
    return <Badge variant={config.variant as 'default' | 'destructive' | 'secondary' | 'outline'}>{config.label}</Badge>;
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
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Package className="w-6 h-6 text-primary" />
              <h1 className="text-3xl font-bold">更新日志</h1>
            </div>
            <p className="text-muted-foreground">
              记录 EvalShare 的每一次更新和改进
              {version && (
                <span className="ml-2 text-sm">
                  当前版本：<Badge variant="outline">v{version}</Badge>
                </span>
              )}
            </p>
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
          ) : changelog && changelog.changelog.length > 0 ? (
            <div className="space-y-4">
              {changelog.changelog.map((entry, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <GitCommit className="w-4 h-4 text-muted-foreground" />
                        <CardTitle className="text-lg">v{entry.version}</CardTitle>
                        {getTypeBadge(entry.type)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {formatDate(entry.date)}
                      </div>
                    </div>
                    {entry.author && (
                      <CardDescription className="flex items-center gap-2">
                        <Tag className="w-3 h-3" />
                        by {entry.author}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-line">
                      {entry.description}
                    </p>
                  </CardContent>
                </Card>
              ))}

              {/* Pagination */}
              {changelog.pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    上一页
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    第 {page} 页，共 {changelog.pagination.totalPages} 页
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(changelog.pagination.totalPages, p + 1))}
                    disabled={page === changelog.pagination.totalPages}
                  >
                    下一页
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                暂无更新记录
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
