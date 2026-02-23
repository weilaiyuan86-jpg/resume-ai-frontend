/**
 * 模板页面类型定义
 */

export interface Template {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  atsScore: number;
  industry: string;
  style: string;
  tags: string[];
  tagsEn: string[];
  isNew: boolean;
  isPopular: boolean;
  previewImage: string;
  features: string[];
  featuresEn: string[];
  suitableFor: string[];
  suitableForEn: string[];
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IndustryFilter {
  id: string;
  name: string;
  nameEn: string;
}

export interface StyleFilter {
  id: string;
  name: string;
  nameEn: string;
}

export interface TemplateFilters {
  industry: string;
  style: string;
  query: string;
}

export interface WhyChooseItem {
  icon: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  stat: string;
  statLabel: string;
  statLabelEn: string;
}

export interface UsageStep {
  step: number;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  icon: string;
}

export interface StyleIntro {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  suitable: string;
  suitableEn: string;
  features: string[];
  featuresEn: string[];
}

export interface IndustryRecommendation {
  industry: string;
  industryEn: string;
  icon: string;
  description: string;
  descriptionEn: string;
  recommendedStyle: string;
  recommendedStyleEn: string;
  keyPoints: string[];
  keyPointsEn: string[];
}

export interface Testimonial {
  name: string;
  role: string;
  roleEn: string;
  company: string;
  content: string;
  contentEn: string;
  rating: number;
}

export interface FAQItem {
  question: string;
  questionEn: string;
  answer: string;
  answerEn: string;
}
