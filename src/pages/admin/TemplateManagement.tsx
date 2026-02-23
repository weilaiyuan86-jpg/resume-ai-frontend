/**
 * 管理后台 - 简历模板管理页面
 * Admin - Resume Template Management
 * 支持模板CRUD、文件上传、缩略图管理
 */

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Save,
  Trash2,
  Eye,
  Download,
  Upload,
  Image as ImageIcon,
  FileText,
  Star,
  CheckCircle,
  X,
  ExternalLink,
  Loader2,
} from 'lucide-react';

// Template type from backend
interface Template {
  id: string;
  slug: string;
  name_zh: string;
  name_en: string;
  description_zh: string;
  description_en: string;
  thumbnail: string;
  preview_images: string[];
  template_url: string;
  category: string;
  tags: string[];
  ats_score: number;
  ats_notes: string;
  color_scheme: string;
  font_family: string;
  layout_type: string;
  download_count: number;
  use_count: number;
  status: 'active' | 'inactive';
  is_featured: boolean;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

// Categories
const categories = [
  { value: 'tech', label: '技术岗' },
  { value: 'business', label: '商业岗' },
  { value: 'creative', label: '创意岗' },
  { value: 'simple', label: '通用' },
  { value: 'entry', label: '应届生' },
  { value: 'career-change', label: '转行者' },
];

// Color schemes
const colorSchemes = [
  { value: 'blue', label: '蓝色' },
  { value: 'green', label: '绿色' },
  { value: 'black', label: '黑色' },
  { value: 'gray', label: '灰色' },
  { value: 'purple', label: '紫色' },
  { value: 'red', label: '红色' },
  { value: 'orange', label: '橙色' },
];

// Layout types
const layoutTypes = [
  { value: 'single', label: '单栏' },
  { value: 'double', label: '双栏' },
  { value: 'creative', label: '创意布局' },
];

// Font families
const fontFamilies = [
  { value: 'default', label: '默认' },
  { value: 'modern', label: '现代字体' },
  { value: 'classic', label: '经典字体' },
  { value: 'elegant', label: '优雅字体' },
];

// API functions
const fetchTemplates = async (): Promise<Template[]> => {
  const response = await fetch('/api/content/templates?limit=100');
  if (!response.ok) throw new Error('Failed to fetch templates');
  const data = await response.json();
  return data.templates || [];
};

const createTemplate = async (template: Partial<Template>): Promise<Template> => {
  const response = await fetch('/api/content/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(template),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to create template');
  }
  return response.json();
};

const updateTemplate = async ({ id, ...data }: Partial<Template> & { id: string }): Promise<Template> => {
  const response = await fetch(`/api/content/templates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to update template');
  }
  return response.json();
};

const deleteTemplate = async (id: string): Promise<void> => {
  const response = await fetch(`/api/content/templates/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete template');
};

const uploadFile = async (file: File, type: 'template' | 'thumbnail'): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);

  const response = await fetch('/api/admin/templates/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Upload failed');
  }

  const data = await response.json();
  return data.url;
};

export default function TemplateManagement() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Partial<Template> | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const [activeTab, setActiveTab] = useState('list');
  const [uploading, setUploading] = useState<'template' | 'thumbnail' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  // Fetch templates
  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['admin', 'templates'],
    queryFn: fetchTemplates,
  });

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'templates'] });
      toast.success('模板创建成功');
      setIsDialogOpen(false);
      setEditingTemplate(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: updateTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'templates'] });
      toast.success('模板更新成功');
      setIsDialogOpen(false);
      setEditingTemplate(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'templates'] });
      toast.success('模板删除成功');
    },
    onError: () => {
      toast.error('删除失败');
    },
  });

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'template' | 'thumbnail') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(type);
    try {
      const url = await uploadFile(file, type);
      if (type === 'template') {
        setEditingTemplate(prev => prev ? { ...prev, template_url: url } : null);
      } else {
        setEditingTemplate(prev => prev ? { ...prev, thumbnail: url } : null);
      }
      toast.success(`${type === 'template' ? '模板文件' : '缩略图'}上传成功`);
    } catch {
      toast.error(`${type === 'template' ? '模板文件' : '缩略图'}上传失败`);
    } finally {
      setUploading(null);
    }
  };

  // Handle save
  const handleSave = () => {
    if (!editingTemplate?.slug || !editingTemplate?.name_zh) {
      toast.error('请填写必填字段');
      return;
    }

    if (editingTemplate.id) {
      updateMutation.mutate(editingTemplate as Template);
    } else {
      createMutation.mutate(editingTemplate);
    }
  };

  // Open create dialog
  const openCreateDialog = () => {
    setEditingTemplate({
      slug: '',
      name_zh: '',
      name_en: '',
      description_zh: '',
      description_en: '',
      category: 'tech',
      ats_score: 95,
      color_scheme: 'blue',
      font_family: 'default',
      layout_type: 'single',
      status: 'active',
      is_featured: false,
      is_premium: false,
      tags: [],
      preview_images: [],
    });
    setIsDialogOpen(true);
  };

  // Open edit dialog
  const openEditDialog = (template: Template) => {
    setEditingTemplate({ ...template });
    setIsDialogOpen(true);
  };

  // Get ATS score color
  const getATSColor = (score: number) => {
    if (score >= 95) return 'bg-green-500';
    if (score >= 90) return 'bg-blue-500';
    if (score >= 85) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">简历模板管理</h1>
          <p className="text-muted-foreground">管理简历模板库，支持文件上传和动态配置</p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          新建模板
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{templates.length}</div>
            <p className="text-xs text-muted-foreground">总模板数</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{templates.filter(t => t.status === 'active').length}</div>
            <p className="text-xs text-muted-foreground">已启用</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{templates.filter(t => t.is_featured).length}</div>
            <p className="text-xs text-muted-foreground">推荐模板</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {templates.reduce((sum, t) => sum + (t.download_count || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">总下载量</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="list">模板列表</TabsTrigger>
          <TabsTrigger value="guide">使用指南</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>所有模板</CardTitle>
              <CardDescription>点击编辑按钮修改模板信息或上传文件</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>缩略图</TableHead>
                      <TableHead>名称</TableHead>
                      <TableHead>分类</TableHead>
                      <TableHead>ATS评分</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>下载/使用</TableHead>
                      <TableHead className="w-32">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {templates.map((template) => (
                      <TableRow key={template.id}>
                        <TableCell>
                          {template.thumbnail ? (
                            <img 
                              src={template.thumbnail} 
                              alt={template.name_zh}
                              className="w-12 h-16 object-cover rounded"
                            />
                          ) : (
                            <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{template.name_zh}</div>
                          <div className="text-sm text-muted-foreground">{template.name_en}</div>
                          <div className="text-xs text-muted-foreground">{template.slug}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {categories.find(c => c.value === template.category)?.label || template.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getATSColor(template.ats_score)} text-white`}>
                            {template.ats_score}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch checked={template.status === 'active'} disabled />
                            {template.is_featured && (
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            )}
                            {template.is_premium && (
                              <Badge className="bg-orange-500 text-white text-xs">高级</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className="text-muted-foreground">下载:</span> {template.download_count || 0}
                          </div>
                          <div className="text-sm">
                            <span className="text-muted-foreground">使用:</span> {template.use_count || 0}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setPreviewTemplate(template)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => openEditDialog(template)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                if (confirm(`确定删除模板 "${template.name_zh}"?`)) {
                                  deleteMutation.mutate(template.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guide" className="mt-6 space-y-6">
          {/* 快速开始 */}
          <Card>
            <CardHeader>
              <CardTitle>快速开始</CardTitle>
              <CardDescription>5分钟学会配置简历模板系统</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="flex flex-col items-center text-center p-4 bg-muted/50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">1</div>
                  <h4 className="font-medium mb-1">创建模板</h4>
                  <p className="text-sm text-muted-foreground">点击"新建模板"，填写slug、名称和分类</p>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-muted/50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">2</div>
                  <h4 className="font-medium mb-1">上传文件</h4>
                  <p className="text-sm text-muted-foreground">上传DOCX模板文件和预览缩略图</p>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-muted/50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">3</div>
                  <h4 className="font-medium mb-1">配置属性</h4>
                  <p className="text-sm text-muted-foreground">设置ATS评分、配色、布局类型</p>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-muted/50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">4</div>
                  <h4 className="font-medium mb-1">发布上线</h4>
                  <p className="text-sm text-muted-foreground">启用模板后前端用户即可查看使用</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 预设模板说明 */}
          <Card>
            <CardHeader>
              <CardTitle>预设模板说明</CardTitle>
              <CardDescription>系统已预置5套专业ATS优化模板，覆盖主流行业</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg bg-blue-50/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded bg-blue-500 text-white flex items-center justify-center font-bold text-sm">Tech</div>
                    <div className="flex-1">
                      <h4 className="font-medium">现代技术专业版 (modern-tech-pro)</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        专为软件工程师设计，单栏布局，技能矩阵展示，ATS评分98分。蓝色配色，突出项目经验和技术栈。
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">技术岗</Badge>
                        <Badge variant="outline">推荐</Badge>
                        <Badge className="bg-green-500 text-white">ATS 98</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg bg-gray-50/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded bg-gray-800 text-white flex items-center justify-center font-bold text-sm">Fin</div>
                    <div className="flex-1">
                      <h4 className="font-medium">经典金融专业版 (classic-finance-pro)</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        专为金融、咨询、法律行业设计，传统时间线布局，黑色配色展现专业稳重。ATS评分97分。
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">商业岗</Badge>
                        <Badge variant="outline">推荐</Badge>
                        <Badge className="bg-green-500 text-white">ATS 97</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg bg-purple-50/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded bg-purple-500 text-white flex items-center justify-center font-bold text-sm">Cre</div>
                    <div className="flex-1">
                      <h4 className="font-medium">极简创意作品集版 (minimal-creative-portfolio)</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        专为设计师、产品经理打造，大量留白，作品集链接区域突出。灰色配色，ATS评分95分。
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">创意岗</Badge>
                        <Badge className="bg-blue-500 text-white">ATS 95</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg bg-indigo-50/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded bg-indigo-900 text-white flex items-center justify-center font-bold text-sm">Exe</div>
                    <div className="flex-1">
                      <h4 className="font-medium">优雅商务高管版 (elegant-business-executive)</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        专为C-level高管设计，展现领导力和战略视野。藏青色配色，高级模板，ATS评分96分。
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">商业岗</Badge>
                        <Badge variant="outline">推荐</Badge>
                        <Badge className="bg-orange-500 text-white">高级</Badge>
                        <Badge className="bg-blue-500 text-white">ATS 96</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 border rounded-lg bg-green-50/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded bg-green-600 text-white flex items-center justify-center font-bold text-sm">New</div>
                    <div className="flex-1">
                      <h4 className="font-medium">应届生入门级潜力版 (entry-level-graduate)</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        专为应届毕业生设计，教育背景优先，突出实习和项目经历。绿色配色，ATS评分97分。
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="outline">应届生</Badge>
                        <Badge variant="outline">推荐</Badge>
                        <Badge className="bg-green-500 text-white">ATS 97</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 配置详解 */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>字段说明</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Slug</span>
                  <span className="font-mono">唯一标识，如 modern-tech</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">分类</span>
                  <span>tech/business/creative/entry/simple</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">ATS评分</span>
                  <span className="font-mono">85-99，根据测试填写</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">配色</span>
                  <span>blue/green/black/gray/purple/navy</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">布局</span>
                  <span>single/double/creative</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">标签</span>
                  <span>最多3个，逗号分隔</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>状态说明</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Switch checked={true} disabled />
                  <div>
                    <div className="font-medium">启用</div>
                    <p className="text-sm text-muted-foreground">模板在前端展示，用户可见可使用</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500 mt-0.5" />
                  <div>
                    <div className="font-medium">推荐</div>
                    <p className="text-sm text-muted-foreground">带有推荐标记，在前端优先排序展示</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Badge className="bg-orange-500 text-white mt-0.5">高级</Badge>
                  <div>
                    <div className="font-medium">高级模板</div>
                    <p className="text-sm text-muted-foreground">仅付费会员可使用，免费用户可见但不可下载</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ATS优化指南 */}
          <Card>
            <CardHeader>
              <CardTitle>ATS优化指南</CardTitle>
              <CardDescription>如何设计一个高分ATS模板</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3 text-green-700">✓ 推荐做法</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                      <span>使用单栏布局，确保解析顺序正确</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                      <span>使用标准字体（Arial, Calibri, Times New Roman）</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                      <span>章节标题使用标准命名（工作经历、教育背景）</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                      <span>适当使用粗体突出关键词</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                      <span>技能列表使用逗号分隔</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-3 text-red-700">✗ 避免做法</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5" />
                      <span>使用表格布局展示工作经历</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5" />
                      <span>在图片中放置关键信息</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5" />
                      <span>使用页眉页脚放置联系方式</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5" />
                      <span>使用特殊符号或装饰性元素</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <X className="w-4 h-4 text-red-500 mt-0.5" />
                      <span>使用复杂的多栏布局</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 注意事项 */}
          <Card className="bg-amber-50 border-amber-200">
            <CardHeader>
              <CardTitle className="text-amber-800">⚠️ 重要提醒</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-amber-700 space-y-2">
                <li>• 模板文件建议使用 .docx 格式，兼容性最佳，Word 2007+ 均可打开</li>
                <li>• 缩略图建议尺寸 400x560 像素，比例 5:7，格式 JPG/PNG，小于 5MB</li>
                <li>• ATS评分应基于实际测试，不要虚高。建议使用 Jobscan 或类似工具测试</li>
                <li>• 标签用逗号分隔，建议最多3个，如 "ATS-Optimized, 技术岗, 项目导向"</li>
                <li>• 修改模板文件后，用户需要重新下载才能获取最新版本</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit/Create Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTemplate?.id ? '编辑模板' : '新建模板'}</DialogTitle>
            <DialogDescription>
              填写模板信息，上传文件后即可在前端展示
            </DialogDescription>
          </DialogHeader>

          {editingTemplate && (
            <div className="space-y-6 py-4">
              {/* Basic Info */}
              <div className="space-y-4">
                <h4 className="font-medium">基本信息</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Slug * (唯一标识)</Label>
                    <Input 
                      value={editingTemplate.slug} 
                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, slug: e.target.value } : null)}
                      placeholder="modern-tech-pro"
                      disabled={!!editingTemplate.id}
                    />
                    <p className="text-xs text-muted-foreground">英文小写，用连字符分隔</p>
                  </div>
                  <div className="space-y-2">
                    <Label>分类 *</Label>
                    <Select 
                      value={editingTemplate.category} 
                      onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, category: value } : null)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>中文名称 *</Label>
                    <Input 
                      value={editingTemplate.name_zh} 
                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, name_zh: e.target.value } : null)}
                      placeholder="现代技术风"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>英文名称</Label>
                    <Input 
                      value={editingTemplate.name_en} 
                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, name_en: e.target.value } : null)}
                      placeholder="Modern Tech Pro"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>中文描述</Label>
                  <Textarea 
                    value={editingTemplate.description_zh} 
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, description_zh: e.target.value } : null)}
                    placeholder="简洁现代，适合技术岗位..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>英文描述</Label>
                  <Textarea 
                    value={editingTemplate.description_en} 
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, description_en: e.target.value } : null)}
                    placeholder="Clean and modern..."
                    rows={2}
                  />
                </div>
              </div>

              {/* File Uploads */}
              <div className="space-y-4">
                <h4 className="font-medium">文件上传</h4>
                
                {/* Thumbnail Upload */}
                <div className="space-y-2">
                  <Label>缩略图</Label>
                  <div className="flex items-center gap-4">
                    {editingTemplate.thumbnail ? (
                      <div className="relative">
                        <img 
                          src={editingTemplate.thumbnail} 
                          alt="Thumbnail"
                          className="w-20 h-28 object-cover rounded border"
                        />
                        <button
                          onClick={() => setEditingTemplate(prev => prev ? { ...prev, thumbnail: '' } : null)}
                          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-28 bg-muted rounded border flex items-center justify-center">
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        ref={thumbnailInputRef}
                        onChange={(e) => handleFileUpload(e, 'thumbnail')}
                        className="hidden"
                      />
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => thumbnailInputRef.current?.click()}
                        disabled={uploading === 'thumbnail'}
                      >
                        {uploading === 'thumbnail' ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4 mr-2" />
                        )}
                        {editingTemplate.thumbnail ? '更换缩略图' : '上传缩略图'}
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">
                        建议尺寸 400x560px，格式 JPG/PNG
                      </p>
                    </div>
                  </div>
                </div>

                {/* Template File Upload */}
                <div className="space-y-2">
                  <Label>模板文件</Label>
                  <div className="flex items-center gap-4">
                    {editingTemplate.template_url ? (
                      <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded flex-1">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm text-green-700 flex-1">已上传模板文件</span>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => window.open(editingTemplate.template_url, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setEditingTemplate(prev => prev ? { ...prev, template_url: '' } : null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-4 flex-1">
                        <input
                          type="file"
                          accept=".docx,.pdf,.doc"
                          ref={fileInputRef}
                          onChange={(e) => handleFileUpload(e, 'template')}
                          className="hidden"
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading === 'template'}
                        >
                          {uploading === 'template' ? (
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          ) : (
                            <FileText className="w-4 h-4 mr-2" />
                          )}
                          上传模板文件
                        </Button>
                        <p className="text-xs text-muted-foreground">
                          支持 .docx, .pdf, .doc 格式
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Style & Settings */}
              <div className="space-y-4">
                <h4 className="font-medium">样式与设置</h4>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>配色方案</Label>
                    <Select 
                      value={editingTemplate.color_scheme} 
                      onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, color_scheme: value } : null)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {colorSchemes.map(scheme => (
                          <SelectItem key={scheme.value} value={scheme.value}>{scheme.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>布局类型</Label>
                    <Select 
                      value={editingTemplate.layout_type} 
                      onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, layout_type: value } : null)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {layoutTypes.map(layout => (
                          <SelectItem key={layout.value} value={layout.value}>{layout.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>字体</Label>
                    <Select 
                      value={editingTemplate.font_family} 
                      onValueChange={(value) => setEditingTemplate(prev => prev ? { ...prev, font_family: value } : null)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fontFamilies.map(font => (
                          <SelectItem key={font.value} value={font.value}>{font.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>ATS评分 (85-99)</Label>
                    <Input 
                      type="number"
                      min={85}
                      max={99}
                      value={editingTemplate.ats_score} 
                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, ats_score: parseInt(e.target.value) || 95 } : null)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>标签 (逗号分隔)</Label>
                    <Input 
                      value={Array.isArray(editingTemplate.tags) ? editingTemplate.tags.join(', ') : editingTemplate.tags} 
                      onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) } : null)}
                      placeholder="ATS-Optimized, 技术岗, 现代"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>ATS优化说明</Label>
                  <Textarea 
                    value={editingTemplate.ats_notes} 
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, ats_notes: e.target.value } : null)}
                    placeholder="此模板的ATS优化要点..."
                    rows={2}
                  />
                </div>
              </div>

              {/* Status & Flags */}
              <div className="space-y-4">
                <h4 className="font-medium">状态与标记</h4>
                
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Switch 
                      checked={editingTemplate.status === 'active'} 
                      onCheckedChange={(checked) => setEditingTemplate(prev => prev ? { ...prev, status: checked ? 'active' : 'inactive' } : null)}
                    />
                    <Label>启用</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch 
                      checked={editingTemplate.is_featured} 
                      onCheckedChange={(checked) => setEditingTemplate(prev => prev ? { ...prev, is_featured: checked } : null)}
                    />
                    <Label>推荐</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch 
                      checked={editingTemplate.is_premium} 
                      onCheckedChange={(checked) => setEditingTemplate(prev => prev ? { ...prev, is_premium: checked } : null)}
                    />
                    <Label>高级(付费)</Label>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              取消
            </Button>
            <Button 
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>模板预览</DialogTitle>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-4">
              <div className="flex gap-4">
                {previewTemplate.thumbnail ? (
                  <img 
                    src={previewTemplate.thumbnail} 
                    alt={previewTemplate.name_zh}
                    className="w-32 h-44 object-cover rounded"
                  />
                ) : (
                  <div className="w-32 h-44 bg-muted rounded flex items-center justify-center">
                    <ImageIcon className="w-10 h-10 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 space-y-2">
                  <h3 className="font-bold text-lg">{previewTemplate.name_zh}</h3>
                  <p className="text-muted-foreground">{previewTemplate.name_en}</p>
                  <p className="text-sm">{previewTemplate.description_zh}</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge>{categories.find(c => c.value === previewTemplate.category)?.label}</Badge>
                    <Badge className={getATSColor(previewTemplate.ats_score)}>ATS {previewTemplate.ats_score}</Badge>
                    {previewTemplate.is_featured && <Badge variant="outline">推荐</Badge>}
                    {previewTemplate.is_premium && <Badge className="bg-orange-500">高级</Badge>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">配色:</span> {colorSchemes.find(c => c.value === previewTemplate.color_scheme)?.label}
                </div>
                <div>
                  <span className="text-muted-foreground">布局:</span> {layoutTypes.find(l => l.value === previewTemplate.layout_type)?.label}
                </div>
                <div>
                  <span className="text-muted-foreground">字体:</span> {fontFamilies.find(f => f.value === previewTemplate.font_family)?.label}
                </div>
                <div>
                  <span className="text-muted-foreground">下载:</span> {previewTemplate.download_count || 0}
                </div>
                <div>
                  <span className="text-muted-foreground">使用:</span> {previewTemplate.use_count || 0}
                </div>
                <div>
                  <span className="text-muted-foreground">状态:</span> {previewTemplate.status === 'active' ? '启用' : '禁用'}
                </div>
              </div>
              {previewTemplate.template_url && (
                <Button 
                  className="w-full gap-2"
                  onClick={() => window.open(previewTemplate.template_url, '_blank')}
                >
                  <Download className="w-4 h-4" />
                  下载模板文件
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
