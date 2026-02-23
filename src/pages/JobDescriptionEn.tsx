import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Building2, MapPin, Users, Sparkles, Wand2 } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export default function JobDescriptionEn() {
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [location, setLocation] = useState('');
  const [reportTo, setReportTo] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [idealProfile, setIdealProfile] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedJD, setGeneratedJD] = useState<string | null>(null);

  const getPrompt = (key: string) => {
    const raw = localStorage.getItem('aiPrompts');
    if (!raw) return undefined;
    try {
      const data = JSON.parse(raw);
      return data?.[key] as string | undefined;
    } catch {
      return undefined;
    }
  };

  const handleGenerate = async () => {
    if (!jobTitle.trim()) return;
    setIsGenerating(true);
    const prompt = getPrompt('job_description') || '';
    const safeDepartment = department || '所属部门';
    const safeLocation = location || '工作地点';
    const safeReportTo = reportTo || '汇报对象';
    const respLines = responsibilities
      ? responsibilities.split('\n').map((value) => value.trim()).filter(Boolean)
      : [];
    const reqLines = requirements
      ? requirements.split('\n').map((value) => value.trim()).filter(Boolean)
      : [];
    const profileLines = idealProfile
      ? idealProfile.split('\n').map((value) => value.trim()).filter(Boolean)
      : [];

    try {
      const response = await fetch(`${API_BASE_URL}/ai/job-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobTitle,
          department,
          location,
          reportTo,
          responsibilities,
          requirements,
          idealProfile,
          prompt,
        }),
      });

      if (response.ok) {
        const data: { jd?: string } = await response.json();
        if (data.jd) {
          setGeneratedJD(data.jd);
          setIsGenerating(false);
          return;
        }
      }
    } catch (error) {
      console.error('job-description api error', error);
    }

    const jd = [
      `# ${jobTitle}`,
      '',
      `${safeDepartment} · ${safeLocation}`,
      '',
      '## Role Overview',
      `We are looking for a ${jobTitle} to join the ${safeDepartment} team and drive key business initiatives. In this role, you will work closely with product, engineering, and business stakeholders to deliver measurable impact.`,
      '',
      'In this role, you will:',
      '- Own end-to-end execution from problem discovery to solution rollout',
      '- Turn data and user feedback into actionable insights and improvements',
      '- Build repeatable processes and best practices for the team',
      '',
      '## Responsibilities',
      ...(respLines.length
        ? respLines.map((line) => `- ${line}`)
        : [
            `- Partner with cross-functional teams and stay aligned with ${safeReportTo} on goals and roadmap`,
            '- Break down business problems into executable projects and deliver on schedule',
            '- Continuously iterate on product and processes based on data and feedback',
            '- Document learnings and build knowledge bases to improve team efficiency',
          ]),
      '',
      '## Requirements',
      ...(reqLines.length
        ? reqLines.map((line) => `- ${line}`)
        : [
            'Bachelor’s degree or above in a relevant field or equivalent experience',
            'Strong structured thinking and clear written and verbal communication skills',
            'Ability to execute in ambiguous environments with strong ownership',
            'Continuous learning mindset and long-term career focus in the field',
          ]),
      '',
      '## Nice to Have',
      ...(profileLines.length
        ? profileLines.map((line) => `- ${line}`)
        : [
            'Experience working in high-growth or cross-functional teams',
            'Hands-on experience leading 0-to-1 or large-scale transformation projects',
            'Deep understanding of the industry landscape and business models',
          ]),
      '',
      '## What You’ll Gain',
      '- Opportunities to solve real-world problems with a high-impact team',
      '- Transparent feedback culture and clear growth paths',
      '- Sustainable pace and reasonable expectations on output',
      '',
      prompt
        ? 'This job description is generated based on a configurable prompt to keep language natural and information clear, making it suitable for posting on career sites and public channels.'
        : 'For more fine-grained control of tone and style, you can configure a dedicated prompt for job descriptions in the admin “AI Settings” panel.',
    ].join('\n');
    setGeneratedJD(jd);
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-brand-gray-3/50">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-brand-black">一键生成职位描述</h1>
              <span className="text-lg text-brand-orange">Job Description Generator</span>
            </div>
            <p className="text-brand-gray-2">
              根据岗位关键信息，生成结构化、易阅读且符合搜索引擎高质量内容要求的中文 JD。
            </p>
            <div className="mt-2 flex items-center gap-2 text-xs text-brand-gray-2">
              <Badge variant="outline" className="border-brand-orange/20 text-brand-orange bg-brand-orange/5">
                更适合投放招聘官网与搜索结果页
              </Badge>
            </div>
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl border border-border shadow-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-brand-black flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-brand-orange" />
                    基本信息
                  </h3>
                  <Badge variant="outline" className="text-brand-gray-2 border-border">
                    必填项：职位名称
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-brand-gray-2 mb-1">职位名称</p>
                    <Input
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="例如：高级前端工程师 / HRBP / 产品运营负责人"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-brand-gray-2 mb-1">所属部门 / 团队</p>
                      <Input
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="例如：增长产品部 / 人力资源部"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-brand-gray-2 mb-1">工作地点</p>
                      <Input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="例如：北京 / 上海 / 远程"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-brand-gray-2 mb-1">汇报对象</p>
                    <Input
                      value={reportTo}
                      onChange={(e) => setReportTo(e.target.value)}
                      placeholder="例如：向产品负责人汇报 / 向 HRD 汇报"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-border shadow-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-brand-black flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-brand-orange" />
                    岗位重点
                  </h3>
                  <Badge variant="outline" className="text-brand-gray-2 border-border">
                    可选，建议列成要点
                  </Badge>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-brand-gray-2 mb-1">主要工作职责</p>
                    <Textarea
                      value={responsibilities}
                      onChange={(e) => setResponsibilities(e.target.value)}
                      placeholder="每行一条，例如：\n- 负责核心业务模块的需求分析与产品设计\n- 跟进项目从立项到上线的完整流程"
                      className="min-h-[96px]"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-brand-gray-2 mb-1">任职要求</p>
                    <Textarea
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="每行一条，例如：\n- 统招本科及以上学历，3 年以上相关经验\n- 熟悉 B 端产品设计，有独立负责项目经验"
                      className="min-h-[96px]"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-brand-gray-2 mb-1">理想候选人画像 / 加分项</p>
                    <Textarea
                      value={idealProfile}
                      onChange={(e) => setIdealProfile(e.target.value)}
                      placeholder="每行一条，例如：\n- 有互联网或 SaaS 行业经验\n- 有从 0 到 1 搭建团队或项目的经历"
                      className="min-h-[96px]"
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !jobTitle.trim()}
                className="w-full h-14 bg-gradient-to-r from-brand-orange to-orange-500 hover:from-brand-orange hover:to-orange-600 text-white text-lg gap-2 shadow-glow hover:shadow-glow-strong transition-all duration-300 ease-elastic hover:scale-105"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-5 h-5 animate-spin" />
                    AI 正在生成 JD...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    生成职位描述
                  </>
                )}
              </Button>
            </div>

            <div className="lg:col-span-3">
              <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b bg-brand-gray-3/50">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-brand-orange" />
                    <span className="text-sm text-brand-gray-2">候选人视角预览</span>
                    <span className="text-xs text-brand-gray-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-brand-orange" />
                      {location || '暂未填写工作地点'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-brand-orange bg-brand-orange/5 border-brand-orange/20">
                      更易理解的 JD 结构
                    </Badge>
                  </div>
                </div>

                <div className="p-8 min-h-[560px]">
                  {generatedJD ? (
                    <div className="prose prose-sm max-w-none">
                      <pre className="whitespace-pre-wrap font-sans text-brand-black leading-relaxed">
                        {generatedJD}
                      </pre>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-brand-gray-2">
                      <Wand2 className="w-16 h-16 mb-4 opacity-30" />
                      <p>填写左侧信息后点击「生成职位描述」，这里将展示候选人可以直接阅读的 JD 文案。</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
