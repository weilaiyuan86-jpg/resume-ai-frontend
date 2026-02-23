#!/usr/bin/env node
/**
 * 预设模板数据同步脚本
 * 如果数据库中没有模板数据，自动插入5套预设模板
 */

import { query } from '../src/database/index.js';

const DEFAULT_TEMPLATES = [
  {
    slug: 'modern-tech-pro',
    name_zh: '现代技术专业版',
    name_en: 'Modern Tech Pro',
    description_zh: '专为软件工程师、数据科学家设计的现代简洁模板。单栏布局，清晰的信息层级，完美适配ATS系统解析。突出技能矩阵和项目经验，让技术背景一目了然。',
    description_en: 'Modern clean template designed for software engineers and data scientists. Single-column layout with clear information hierarchy, perfectly optimized for ATS parsing. Highlights skills matrix and project experience.',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=560&fit=crop',
    category: 'tech',
    tags: ['ATS-Optimized', 'Skills Matrix', 'Project Focus'],
    ats_score: 98,
    ats_notes: '单栏布局确保ATS最佳解析；技能矩阵设计便于关键词匹配；项目描述区域突出技术栈和量化成果；避免使用表格和图形元素',
    color_scheme: 'blue',
    font_family: 'modern',
    layout_type: 'single',
    is_featured: true,
    is_premium: false,
    status: 'active',
  },
  {
    slug: 'classic-finance-pro',
    name_zh: '经典金融专业版',
    name_en: 'Classic Finance Pro',
    description_zh: '专为金融、咨询、法律行业设计的经典正式模板。传统时间线布局，强调工作经历和教育背景。深色调配色展现专业稳重形象，适合申请投行、四大、律所等保守行业。',
    description_en: 'Classic formal template designed for finance, consulting, and legal industries. Traditional timeline layout emphasizing work experience and education. Deep color tones convey professional stability, ideal for investment banks, Big Four, and law firms.',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=560&fit=crop',
    category: 'business',
    tags: ['ATS-Optimized', 'Professional', 'Finance Focus'],
    ats_score: 97,
    ats_notes: '标准字体确保跨平台兼容性；传统布局HR最熟悉；证书和资质展示区域突出；量化业绩描述模板内置；避免任何装饰性元素',
    color_scheme: 'black',
    font_family: 'classic',
    layout_type: 'single',
    is_featured: true,
    is_premium: false,
    status: 'active',
  },
  {
    slug: 'minimal-creative-portfolio',
    name_zh: '极简创意作品集版',
    name_en: 'Minimal Creative Portfolio',
    description_zh: '专为设计师、产品经理、市场营销人员打造的极简风格模板。大量留白让内容呼吸，精选的项目展示区域可以链接到作品集。在保持创意感的同时确保ATS可解析。',
    description_en: 'Minimalist template for designers, product managers, and marketers. Generous white space lets content breathe, with curated project showcase areas that can link to portfolios. Maintains creative feel while ensuring ATS parseability.',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=560&fit=crop',
    category: 'creative',
    tags: ['ATS-Friendly', 'Portfolio Link', 'Clean Design'],
    ats_score: 95,
    ats_notes: '纯文本设计确保ATS完全可读；作品集链接区域清晰标注；技能标签云设计便于扫描；字体对比度经过WCAG标准测试',
    color_scheme: 'gray',
    font_family: 'modern',
    layout_type: 'single',
    is_featured: false,
    is_premium: false,
    status: 'active',
  },
  {
    slug: 'elegant-business-executive',
    name_zh: '优雅商务高管版',
    name_en: 'Elegant Business Executive',
    description_zh: '专为C-level高管、总监、VP级别设计的优雅模板。精致的细节处理，高级配色方案，展现领导力与战略视野。突出管理规模、业绩成就和商业影响力。',
    description_en: 'Elegant template designed for C-level executives, directors, and VPs. Refined details with premium color scheme showcasing leadership and strategic vision. Highlights team size, achievements, and business impact.',
    thumbnail: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=560&fit=crop',
    category: 'business',
    tags: ['Executive Level', 'Leadership Focus', 'ATS-Optimized'],
    ats_score: 96,
    ats_notes: '管理规模量化展示；业绩数据突出区域；战略项目描述框架；避免过于花哨的设计元素；标准章节顺序确保ATS解析',
    color_scheme: 'navy',
    font_family: 'elegant',
    layout_type: 'single',
    is_featured: true,
    is_premium: true,
    status: 'active',
  },
  {
    slug: 'entry-level-graduate',
    name_zh: '应届生入门级潜力版',
    name_en: 'Entry Level Graduate',
    description_zh: '专为应届毕业生和零经验求职者设计的模板。教育背景优先展示，突出实习经历、课程项目和可迁移技能。帮助新人突破"需要经验才能获得经验"的死循环。',
    description_en: 'Template designed for new graduates and entry-level job seekers. Education section prioritized, highlighting internships, course projects, and transferable skills. Helps break the "need experience to get experience" catch-22.',
    thumbnail: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=560&fit=crop',
    category: 'entry',
    tags: ['New Graduate', 'Internship Focus', 'Skills First'],
    ats_score: 97,
    ats_notes: '教育背景区域突出；实习经历描述指导；课程项目成果量化；技能优先于工作经历；相关课程展示区域；社团活动领导力体现',
    color_scheme: 'green',
    font_family: 'modern',
    layout_type: 'single',
    is_featured: true,
    is_premium: false,
    status: 'active',
  },
];

async function seedTemplates() {
  console.log('🌱 开始同步预设模板数据...\n');

  try {
    // 检查现有模板数量
    const countResult = await query('SELECT COUNT(*) FROM resume_templates');
    const existingCount = parseInt(countResult.rows[0].count);
    
    console.log(`📊 当前数据库中有 ${existingCount} 个模板`);

    let inserted = 0;
    let skipped = 0;

    for (const template of DEFAULT_TEMPLATES) {
      // 检查是否已存在
      const checkResult = await query(
        'SELECT id FROM resume_templates WHERE slug = $1',
        [template.slug]
      );

      if (checkResult.rows.length > 0) {
        console.log(`⏭️  跳过已存在: ${template.name_zh} (${template.slug})`);
        skipped++;
        continue;
      }

      // 插入新模板
      await query(
        `INSERT INTO resume_templates (
          slug, name_zh, name_en, description_zh, description_en,
          thumbnail, category, tags, ats_score, ats_notes,
          color_scheme, font_family, layout_type,
          is_featured, is_premium, status, download_count, use_count
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, 0, 0)`,
        [
          template.slug,
          template.name_zh,
          template.name_en,
          template.description_zh,
          template.description_en,
          template.thumbnail,
          template.category,
          template.tags,
          template.ats_score,
          template.ats_notes,
          template.color_scheme,
          template.font_family,
          template.layout_type,
          template.is_featured,
          template.is_premium,
          template.status,
        ]
      );

      console.log(`✅ 已插入: ${template.name_zh} (${template.slug})`);
      inserted++;
    }

    console.log('\n📈 同步完成:');
    console.log(`   新增: ${inserted} 个模板`);
    console.log(`   跳过: ${skipped} 个已存在模板`);
    console.log(`   总计: ${existingCount + inserted} 个模板\n`);

    // 显示当前模板列表
    const listResult = await query(
      'SELECT slug, name_zh, ats_score, status FROM resume_templates ORDER BY created_at DESC'
    );
    
    console.log('📋 当前模板列表:');
    listResult.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.name_zh} (${row.slug}) - ATS:${row.ats_score} - ${row.status}`);
    });

    console.log('\n✨ 预设模板同步完成！');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ 同步失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seedTemplates();
