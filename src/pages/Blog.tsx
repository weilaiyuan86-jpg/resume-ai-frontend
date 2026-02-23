/**
 * 博客页面 - API 数据版本
 * Blog Page with API Data
 */

import { useState } from 'react';
import {
  Search,
  Clock,
  ArrowRight,
  ChevronRight,
  Users,
  FileText,
  Target,
  Sparkles,
  ChevronLeft,
  ChevronDown,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { OptimizedImage } from '@/components/OptimizedImage';
import { usePosts, useCategories, useHotTopics } from '@/hooks/useContent';

const jobSeekerTopItems = [
  {
    id: 1,
    title: 'AI 简历优化 + ATS 检测套餐',
    titleEn: 'AI Resume + ATS Checker Bundle',
    description: '提升简历通过率，适合正在海投的大厂求职者',
    descriptionEn: 'Increase resume pass rate for big tech applications',
    badge: '提升过筛率',
    badgeEn: 'Higher pass rate',
  },
  {
    id: 2,
    title: '一对一简历深度修改',
    titleEn: '1:1 Resume Deep Review',
    description: '适合目标明确、想冲击 dream company 的同学',
    descriptionEn: 'Best for targeting specific dream companies',
    badge: '高意向职位',
    badgeEn: 'Focused roles',
  },
  {
    id: 3,
    title: '结构化面试题库 + 模拟面试',
    titleEn: 'Structured Question Bank + Mock Interview',
    description: '帮助准备行为面试和系统设计面试',
    descriptionEn: 'Prepare for behavioral and system design interviews',
    badge: '面试冲刺',
    badgeEn: 'Interview prep',
  },
  {
    id: 4,
    title: '英文简历润色与本地化',
    titleEn: 'English Resume Localization',
    description: '适合准备出海、北美或新加坡机会的求职者',
    descriptionEn: 'Ideal for overseas job seekers',
    badge: '海外求职',
    badgeEn: 'Overseas roles',
  },
  {
    id: 5,
    title: '一对一职业路径咨询',
    titleEn: '1:1 Career Strategy Session',
    description: '帮你梳理下一步职业路径和求职策略',
    descriptionEn: 'Clarify next steps and job search strategy',
    badge: '职业规划',
    badgeEn: 'Career plan',
  },
];

// 相关资源
const relatedResources = [
  {
    id: 1,
    title: 'ATS 简历检测器',
    titleEn: 'ATS Resume Checker',
    description: '检测简历 ATS 兼容性，获取优化建议',
    descriptionEn: 'Check ATS compatibility and get optimization suggestions',
    icon: FileText,
    link: '/ats-checker',
  },
  {
    id: 2,
    title: 'AI 简历编辑器',
    titleEn: 'AI Resume Editor',
    description: '智能优化简历内容，提升竞争力',
    descriptionEn: 'AI-powered resume optimization',
    icon: Sparkles,
    link: '/resume-editor',
  },
  {
    id: 3,
    title: '模拟面试系统',
    titleEn: 'Mock Interview',
    description: 'AI 模拟真实面试场景，即时反馈',
    descriptionEn: 'AI-powered mock interviews with instant feedback',
    icon: Target,
    link: '/ai-interview',
  },
];

// 团队成员
const teamMembers = [
  {
    id: 1,
    name: '张明远',
    nameEn: 'Michael Zhang',
    role: '前 Google HR',
    roleEn: 'Ex-Google HR',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
    bio: '10年硅谷大厂招聘经验，经手过 5000+ 简历筛选',
    bioEn: '10 years of recruiting experience at top tech companies, reviewed 5000+ resumes',
  },
  {
    id: 2,
    name: '李思涵',
    nameEn: 'Sarah Li',
    role: '资深软件工程师',
    roleEn: 'Senior Software Engineer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    bio: 'Meta 高级工程师，专注面试辅导与算法训练',
    bioEn: 'Senior engineer at Meta, specializing in interview coaching',
  },
  {
    id: 3,
    name: '王律师',
    nameEn: 'David Wang',
    role: '移民律师',
    roleEn: 'Immigration Attorney',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    bio: '15年移民法经验，帮助 2000+ 留学生解决身份问题',
    bioEn: '15 years of immigration law experience, helped 2000+ students',
  },
];

export default function Blog() {
  const navigate = useNavigate();
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');
  
  // 从 URL 获取分类参数
  const searchParams = new URLSearchParams(location.search);
  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const tagParam = searchParams.get('tag') || '';
  const activeTag = tagParam;
  
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [page, setPage] = useState(1);
  const [showAllTopics, setShowAllTopics] = useState(false);

  // 获取数据
  const { posts, loading: postsLoading, pagination } = usePosts(
    selectedCategory || undefined,
    searchQuery || undefined,
    page,
    12,
    activeTag || undefined,
  );
  const { categories } = useCategories();
  const { topics } = useHotTopics();

  // 精选文章（前3篇）
  const featuredPosts = posts.filter(p => p.is_featured).slice(0, 3);
  // 普通文章
  const regularPosts = posts.filter(p => !p.is_featured);

  // 处理分类切换
  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (searchQuery) params.set('search', searchQuery);
    if (activeTag) params.set('tag', activeTag);
    navigate(`/blog?${params.toString()}`, { replace: true });
  };

  const handleTagClick = (tag: string) => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    params.set('tag', tag);
    navigate(`/blog?${params.toString()}`);
    setPage(1);
  };

  const clearTagFilter = () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery) params.set('search', searchQuery);
    navigate(`/blog?${params.toString()}`);
    setPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchQuery) params.set('search', searchQuery);
    if (activeTag) params.set('tag', activeTag);
    navigate(`/blog?${params.toString()}`, { replace: true });
  };

  // 计算阅读时间
  const getReadTime = (content: string) => {
    const words = content?.length || 0;
    const minutes = Math.ceil(words / 300);
    return isEnglish ? `${minutes} min read` : `${minutes}分钟`;
  };

  const Navigation = isEnglish ? NavigationEn : Navbar;
  const FooterComponent = isEnglish ? FooterEn : Footer;

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>{isEnglish ? 'Blog & Resources - EvalShare' : '职业博客 - EvalShare'}</title>
        <meta name="description" content={isEnglish 
          ? 'Career guides, interview tips, and job search resources for international students'
          : '留学生求职指南、面试技巧、简历优化方法，助你拿到心仪 Offer'
        } />
      </Helmet>

      <Navigation />

      <main className="pt-16">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Breadcrumb className="mb-8">
              <BreadcrumbList className="text-gray-400">
                <BreadcrumbItem>
                  <BreadcrumbLink href="/" className="hover:text-white">
                    {isEnglish ? 'Home' : '首页'}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbPage className="text-white">
                  {isEnglish ? 'Blog' : '职业博客'}
                </BreadcrumbPage>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="max-w-3xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                {isEnglish ? 'Career Resources & Guides' : '职业资源与求职指南'}
              </h1>
              <p className="text-xl text-gray-300 mb-8">
                {isEnglish 
                  ? 'Expert advice on resumes, interviews, and career development from industry professionals'
                  : '来自行业专家的简历优化、面试技巧与职业发展建议，助你斩获心仪 Offer'
                }
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-3 max-w-xl">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder={isEnglish ? 'Search articles...' : '搜索文章...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  />
                </div>
                <Button type="submit" className="h-12 px-6 bg-brand-orange hover:bg-brand-orange/90">
                  {isEnglish ? 'Search' : '搜索'}
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="border-b bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-4 overflow-x-auto pb-2">
              <Button
                variant={selectedCategory === '' ? 'default' : 'ghost'}
                onClick={() => handleCategoryChange('')}
                className="whitespace-nowrap"
              >
                {isEnglish ? 'All' : '全部'}
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.slug ? 'default' : 'ghost'}
                  onClick={() => handleCategoryChange(cat.slug)}
                  className="whitespace-nowrap"
                >
                  {isEnglish ? cat.name_en : cat.name_zh}
                </Button>
              ))}
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Featured Articles */}
              {featuredPosts.length > 0 && page === 1 && !searchQuery && (
                <section>
                  <h2 className="text-2xl font-bold mb-6">
                    {isEnglish ? 'Featured Articles' : '精选文章'}
                  </h2>
                  <div className="space-y-6">
                    {featuredPosts.map((post) => (
                      <Card key={post.id} className="overflow-hidden group cursor-pointer">
                        <div className="grid md:grid-cols-2 gap-0">
                          <div className="aspect-[4/3] md:aspect-auto overflow-hidden">
                            <OptimizedImage
                              src={
                                post.cover_image ||
                                'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=500&fit=crop'
                              }
                              alt={
                                (isEnglish ? post.title_en : post.title_zh) ||
                                post.title_zh ||
                                post.title_en ||
                                'Blog cover'
                              }
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="p-6 flex flex-col justify-center">
                            <Badge className="w-fit mb-3 bg-brand-orange">
                              {isEnglish ? post.category_name_en : post.category_name}
                            </Badge>
                            <h3 className="text-xl font-bold mb-3 group-hover:text-brand-orange transition-colors">
                              {isEnglish ? post.title_en : post.title_zh}
                            </h3>
                            <p className="text-gray-600 mb-4 line-clamp-2">
                              {isEnglish ? post.summary_en : post.summary_zh}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {getReadTime(post.content_zh)}
                              </span>
                              <span>
                                {(() => {
                                  const dateStr = post.published_at || post.created_at;
                                  return dateStr ? new Date(dateStr).toLocaleDateString() : '';
                                })()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              )}

              {/* Article List */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">
                    {searchQuery 
                      ? (isEnglish ? `Search Results: "${searchQuery}"` : `"${searchQuery}" 的搜索结果`)
                      : activeTag
                        ? (isEnglish ? `Articles about "${activeTag}"` : `关于「${activeTag}」的文章`)
                        : (isEnglish ? 'Latest Articles' : '最新文章')
                    }
                  </h2>
                  {activeTag && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearTagFilter}
                    >
                      {isEnglish ? 'Clear keyword filter' : '清除关键词筛选'}
                    </Button>
                  )}
                </div>
                
                {postsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-orange"></div>
                  </div>
                ) : regularPosts.length === 0 && featuredPosts.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    {isEnglish ? 'No articles found' : '暂无文章'}
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {regularPosts.map((post) => (
                        <Card key={post.id} className="group hover:shadow-lg transition-shadow">
                          <Link to={`/blog/${post.slug}`}>
                            <CardContent className="p-6">
                              <div className="flex gap-4">
                                <div className="w-32 h-24 rounded-lg overflow-hidden shrink-0">
                                  <OptimizedImage
                                    src={
                                      post.cover_image ||
                                      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop'
                                    }
                                    alt={
                                      (isEnglish ? post.title_en : post.title_zh) ||
                                      post.title_zh ||
                                      post.title_en ||
                                      'Blog cover'
                                    }
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <Badge variant="secondary" className="mb-2">
                                    {isEnglish ? post.category_name_en : post.category_name}
                                  </Badge>
                                  <h3 className="font-bold text-lg mb-2 group-hover:text-brand-orange transition-colors line-clamp-1">
                                    {isEnglish ? post.title_en : post.title_zh}
                                  </h3>
                                  <p className="text-gray-600 text-sm line-clamp-2 mb-2">
                                    {isEnglish ? post.summary_en : post.summary_zh}
                                  </p>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-4 text-sm text-gray-500">
                                      <span className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        {getReadTime(post.content_zh)}
                                      </span>
                                      <span>
                                        {(() => {
                                          const dateStr = post.published_at || post.created_at;
                                          return dateStr
                                            ? new Date(dateStr).toLocaleDateString()
                                            : '';
                                        })()}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Users className="h-4 w-4" />
                                        {post.view_count}
                                      </span>
                                    </div>
                                    {post.keywords && post.keywords.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {post.keywords.slice(0, 5).map((kw) => (
                                          <button
                                            key={kw}
                                            type="button"
                                            onClick={(e) => {
                                              e.preventDefault();
                                              e.stopPropagation();
                                              handleTagClick(kw);
                                            }}
                                            className="px-2 py-0.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs text-gray-700"
                                          >
                                            {kw}
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-brand-orange transition-colors shrink-0 self-center" />
                              </div>
                            </CardContent>
                          </Link>
                        </Card>
                      ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                      <div className="flex items-center justify-center gap-2 mt-8">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page <= 1}
                          onClick={() => setPage(p => p - 1)}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm text-gray-600">
                          {page} / {pagination.totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={page >= pagination.totalPages}
                          onClick={() => setPage(p => p + 1)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </section>
            </div>

            {/* Sidebar */}
            <aside className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-brand-orange" />
                    {isEnglish ? 'Hot Topics' : '热门话题'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {topics.slice(0, showAllTopics ? undefined : 10).map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery(topic.name_zh || topic.name_en || '');
                          setPage(1);
                        }}
                        className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full text-sm transition-colors"
                      >
                        {isEnglish ? topic.name_en : topic.name_zh}
                      </button>
                    ))}
                  </div>
                  {topics.length > 10 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3"
                      onClick={() => setShowAllTopics(!showAllTopics)}
                    >
                      {showAllTopics 
                        ? (isEnglish ? 'Show Less' : '收起')
                        : (isEnglish ? 'Show More' : '查看更多')
                      }
                      <ChevronDown className={`h-4 w-4 ml-1 transition-transform ${showAllTopics ? 'rotate-180' : ''}`} />
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {isEnglish ? 'Recommended Tools' : '推荐工具'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {relatedResources.map((resource) => (
                    <Link
                      key={resource.id}
                      to={resource.link}
                      className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
                    >
                      <div className="p-2 bg-brand-orange/10 rounded-lg shrink-0">
                        <resource.icon className="h-5 w-5 text-brand-orange" />
                      </div>
                      <div>
                        <h4 className="font-medium group-hover:text-brand-orange transition-colors">
                          {isEnglish ? resource.titleEn : resource.title}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {isEnglish ? resource.descriptionEn : resource.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {isEnglish ? 'Job Seeker Must-Buy Top 5' : '求职者必买 Top 5'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {jobSeekerTopItems.map((item, index) => (
                    <div key={item.id} className="flex items-start gap-3">
                      <div className="h-7 w-7 rounded-full bg-brand-orange text-white flex items-center justify-center text-xs font-semibold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-medium">
                            {isEnglish ? item.titleEn : item.title}
                          </h4>
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 whitespace-nowrap">
                            {isEnglish ? item.badgeEn : item.badge}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {isEnglish ? item.descriptionEn : item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {isEnglish ? 'Our Experts' : '专家团队'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={member.avatar} alt={isEnglish ? member.nameEn : member.name} />
                        <AvatarFallback>{member.name[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium">{isEnglish ? member.nameEn : member.name}</h4>
                        <p className="text-sm text-gray-500">{isEnglish ? member.roleEn : member.role}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </main>

      <FooterComponent />
    </div>
  );
}
