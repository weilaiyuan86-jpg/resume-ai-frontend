#!/usr/bin/env node
/**
 * 会员权益预设数据同步脚本
 * 同步所有预设数据：定价、权益定义、套餐配置
 */

import { query } from '../src/database/index.js';

const DEFAULT_DATA = {
  zh: {
    pricing: [
      {
        code: 'pro_monthly_cn', name: '专业版', subtitle: '适合积极求职的专业人士',
        description: '无限次 ATS 简历检测、AI 润色，每月10次简历生成',
        monthly_price: 2900, yearly_price: 19900, yearly_discount: 43,
        currency: 'CNY', billing_cycle: 'monthly', region: 'CN', locale: 'zh-CN',
        lang: 'zh', plan_type: 'pro',
        features: ['无限次 ATS 简历检测', '无限次 AI 智能润色', '每月10次 AI 简历生成', '20份简历存储', '全部30+专业模板', '每月10次AI模拟面试', '求职信生成', '薪资洞察数据'],
        feature_tags: ['推荐', '性价比最高'], is_popular: true, sort_order: 2,
      },
      {
        code: 'career_monthly_cn', name: '求职加速版', subtitle: 'VIP服务，助你快速斩获Offer',
        description: '全部功能无限使用，包含人工职业咨询服务',
        monthly_price: 9900, yearly_price: 69900, yearly_discount: 41,
        currency: 'CNY', billing_cycle: 'monthly', region: 'CN', locale: 'zh-CN',
        lang: 'zh', plan_type: 'career',
        features: ['全部专业版功能无限使用', '无限次AI模拟面试+分析', '1对1职业咨询（每月1次）', '人工简历精修（每月1次）', '真人模拟面试（每季1次）', '优先内推机会', '专属求职教练', '微信1对1客服支持'],
        feature_tags: ['VIP', '人工服务'], is_popular: false, sort_order: 3,
      },
    ],
    definitions: [
      { key: 'ats_check', name: 'ATS简历检测', description: '检测简历在ATS系统中的兼容性', unit: '次', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_polish', name: 'AI智能润色', description: 'AI优化简历内容表述', unit: '次', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_generate', name: 'AI简历生成', description: '根据JD生成完整简历', unit: '次', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'resume_storage', name: '简历存储数量', description: '可保存的简历版本数', unit: '份', reset_period: 'never', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_interview', name: 'AI模拟面试', description: 'AI模拟面试练习', unit: '次', reset_period: 'monthly', category: 'interview', is_external: false, coming_soon: false },
      { key: 'cover_letter', name: '求职信生成', description: '根据简历生成求职信', unit: '次', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'salary_insights', name: '薪资洞察', description: '查看职位薪资数据', unit: '次', reset_period: 'monthly', category: 'tools', is_external: false, coming_soon: false },
      { key: 'linkedin_optimizer', name: 'LinkedIn优化', description: '优化LinkedIn个人资料', unit: '次', reset_period: 'monthly', category: 'tools', is_external: false, coming_soon: false },
      { key: 'career_coaching', name: '职业咨询', description: '1对1职业咨询服务', unit: '次', reset_period: 'monthly', category: 'service', is_external: true, coming_soon: false },
      { key: 'resume_review', name: '简历精修', description: '专家人工简历修改', unit: '次', reset_period: 'monthly', category: 'service', is_external: true, coming_soon: false },
      { key: 'mock_interview_live', name: '真人模拟面试', description: '与真人进行模拟面试', unit: '次', reset_period: 'quarterly', category: 'service', is_external: true, coming_soon: false },
    ],
    plans: {
      free: { ats_check: { limit: 10, period: 'monthly' }, ai_polish: { limit: 5, period: 'monthly' }, ai_generate: { limit: 3, period: 'monthly' }, resume_storage: { limit: 5, period: 'never' }, ai_interview: { limit: 2, period: 'monthly' }, cover_letter: { limit: 0, period: 'monthly' }, salary_insights: { limit: 3, period: 'monthly' }, linkedin_optimizer: { limit: 1, period: 'monthly' } },
      pro: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: 20, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: 20, period: 'monthly' }, cover_letter: { limit: 10, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: 5, period: 'monthly' } },
      career: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: -1, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: -1, period: 'monthly' }, cover_letter: { limit: -1, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: -1, period: 'monthly' }, career_coaching: { limit: 1, period: 'monthly' }, resume_review: { limit: 1, period: 'monthly' }, mock_interview_live: { limit: 1, period: 'quarterly' } },
    },
  },
  en: {
    pricing: [
      {
        code: 'pro_monthly_en', name: 'Pro', subtitle: 'For active job seekers',
        description: 'Unlimited ATS checks and AI polish, 20 resume generations per month',
        monthly_price: 990, yearly_price: 7900, yearly_discount: 33,
        currency: 'USD', billing_cycle: 'monthly', region: 'US', locale: 'en-US',
        lang: 'en', plan_type: 'pro',
        features: ['Unlimited ATS resume checks', 'Unlimited AI polish', '20 AI resume generations per month', 'Unlimited resume storage', 'All 50+ premium templates', '20 AI mock interviews per month', 'Cover letter generator', 'Salary insights & analytics', 'LinkedIn optimization'],
        feature_tags: ['Recommended', 'Best Value'], is_popular: true, sort_order: 2,
      },
      {
        code: 'career_monthly_en', name: 'Career', subtitle: 'VIP services to accelerate your job search',
        description: 'Unlimited everything plus human career coaching',
        monthly_price: 2900, yearly_price: 24900, yearly_discount: 28,
        currency: 'USD', billing_cycle: 'monthly', region: 'US', locale: 'en-US',
        lang: 'en', plan_type: 'career',
        features: ['All Pro features unlimited', 'Unlimited AI mock interviews', '1-on-1 career coaching (monthly)', 'Expert resume review (monthly)', 'Live mock interview (quarterly)', 'Priority referral access', 'Dedicated career coach', 'Priority support'],
        feature_tags: ['VIP', 'Human Service'], is_popular: false, sort_order: 3,
      },
    ],
    definitions: [
      { key: 'ats_check', name: 'ATS Resume Check', description: 'Check resume ATS compatibility', unit: 'times', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_polish', name: 'AI Polish', description: 'AI-powered resume content optimization', unit: 'times', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_generate', name: 'AI Resume Generate', description: 'Generate complete resume from JD', unit: 'times', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'resume_storage', name: 'Resume Storage', description: 'Number of resume versions you can save', unit: 'resumes', reset_period: 'never', category: 'resume', is_external: false, coming_soon: false },
      { key: 'ai_interview', name: 'AI Mock Interview', description: 'AI-powered interview practice', unit: 'times', reset_period: 'monthly', category: 'interview', is_external: false, coming_soon: false },
      { key: 'cover_letter', name: 'Cover Letter', description: 'Generate cover letter from resume', unit: 'times', reset_period: 'monthly', category: 'resume', is_external: false, coming_soon: false },
      { key: 'salary_insights', name: 'Salary Insights', description: 'View job salary data', unit: 'times', reset_period: 'monthly', category: 'tools', is_external: false, coming_soon: false },
      { key: 'linkedin_optimizer', name: 'LinkedIn Optimizer', description: 'Optimize LinkedIn profile', unit: 'times', reset_period: 'monthly', category: 'tools', is_external: false, coming_soon: false },
      { key: 'career_coaching', name: 'Career Coaching', description: '1-on-1 career coaching session', unit: 'times', reset_period: 'monthly', category: 'service', is_external: true, coming_soon: false },
      { key: 'resume_review', name: 'Resume Review', description: 'Expert resume review and editing', unit: 'times', reset_period: 'monthly', category: 'service', is_external: true, coming_soon: false },
      { key: 'mock_interview_live', name: 'Live Mock Interview', description: 'Practice interview with real person', unit: 'times', reset_period: 'quarterly', category: 'service', is_external: true, coming_soon: false },
    ],
    plans: {
      free: { ats_check: { limit: 10, period: 'monthly' }, ai_polish: { limit: 5, period: 'monthly' }, ai_generate: { limit: 3, period: 'monthly' }, resume_storage: { limit: 5, period: 'never' }, ai_interview: { limit: 2, period: 'monthly' }, cover_letter: { limit: 0, period: 'monthly' }, salary_insights: { limit: 3, period: 'monthly' }, linkedin_optimizer: { limit: 1, period: 'monthly' } },
      pro: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: 20, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: 20, period: 'monthly' }, cover_letter: { limit: 10, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: 5, period: 'monthly' } },
      career: { ats_check: { limit: -1, period: 'monthly' }, ai_polish: { limit: -1, period: 'monthly' }, ai_generate: { limit: -1, period: 'monthly' }, resume_storage: { limit: -1, period: 'never' }, ai_interview: { limit: -1, period: 'monthly' }, cover_letter: { limit: -1, period: 'monthly' }, salary_insights: { limit: -1, period: 'monthly' }, linkedin_optimizer: { limit: -1, period: 'monthly' }, career_coaching: { limit: 1, period: 'monthly' }, resume_review: { limit: 1, period: 'monthly' }, mock_interview_live: { limit: 1, period: 'quarterly' } },
    },
  },
};

async function seedEntitlements() {
  console.log('🌱 开始同步会员权益预设数据...\n');

  const results = { zh: { pricing: 0, definitions: 0, plans: 0 }, en: { pricing: 0, definitions: 0, plans: 0 } };

  try {
    for (const lang of ['zh', 'en']) {
      console.log(`\n📍 同步 ${lang === 'zh' ? '中文' : '英文'} 数据...`);
      const data = DEFAULT_DATA[lang];

      // 1. 同步定价方案
      for (const plan of data.pricing) {
        const existing = await query('SELECT id FROM pricing_plans WHERE code = $1', [plan.code]);
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO pricing_plans (code, name, subtitle, description, monthly_price, yearly_price, yearly_discount, currency, billing_cycle, region, locale, lang, plan_type, features, feature_tags, is_popular, sort_order, is_active)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, true)`,
            [plan.code, plan.name, plan.subtitle, plan.description, plan.monthly_price, plan.yearly_price, plan.yearly_discount, plan.currency, plan.billing_cycle, plan.region, plan.locale, plan.lang, plan.plan_type, plan.features, plan.feature_tags, plan.is_popular, plan.sort_order]
          );
          results[lang].pricing++;
          console.log(`  ✅ 定价: ${plan.name}`);
        } else {
          console.log(`  ⏭️  定价已存在: ${plan.name}`);
        }
      }

      // 2. 同步权益定义
      const defTable = lang === 'en' ? 'entitlement_definitions_en' : 'entitlement_definitions';
      for (const def of data.definitions) {
        const existing = await query(`SELECT key FROM ${defTable} WHERE key = $1`, [def.key]);
        if (existing.rows.length === 0) {
          await query(
            `INSERT INTO ${defTable} (key, name, description, unit, reset_period, category, is_external, coming_soon) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [def.key, def.name, def.description, def.unit, def.reset_period, def.category, def.is_external, def.coming_soon]
          );
          results[lang].definitions++;
          console.log(`  ✅ 权益: ${def.name}`);
        } else {
          console.log(`  ⏭️  权益已存在: ${def.name}`);
        }
      }

      // 3. 同步套餐权益配置
      const planTable = lang === 'en' ? 'plan_entitlements_en' : 'plan_entitlements';
      for (const [planType, entitlements] of Object.entries(data.plans)) {
        for (const [key, config] of Object.entries(entitlements)) {
          const existing = await query(`SELECT id FROM ${planTable} WHERE plan_type = $1 AND entitlement_key = $2`, [planType, key]);
          if (existing.rows.length === 0) {
            await query(
              `INSERT INTO ${planTable} (plan_type, entitlement_key, limit_value, period) VALUES ($1, $2, $3, $4)`,
              [planType, key, config.limit, config.period]
            );
            results[lang].plans++;
          }
        }
      }
      console.log(`  ✅ 套餐配置已同步`);
    }

    console.log('\n📊 同步完成:');
    console.log(`  中文: 定价 ${results.zh.pricing} 个, 权益 ${results.zh.definitions} 个, 套餐配置 ${results.zh.plans} 个`);
    console.log(`  英文: 定价 ${results.en.pricing} 个, 权益 ${results.en.definitions} 个, 套餐配置 ${results.en.plans} 个`);
    console.log('\n✨ 会员权益预设数据同步完成！');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ 同步失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

seedEntitlements();
