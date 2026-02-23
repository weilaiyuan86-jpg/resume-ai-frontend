/**
 * AI 提示词管理
 * AI Prompts Manager
 */

export class AIPrompts {
  /**
   * 获取系统角色提示词
   */
  getSystemRole(scenario, language = 'zh') {
    const roles = {
      zh: {
        ats: '你是一个专业的 ATS (Applicant Tracking System) 简历评估专家。请提供详细、客观的简历评估报告。必须返回有效的 JSON 格式。',
        polish: '你是一个专业的简历撰写专家，擅长用数据化、结果导向的语言优化简历内容。请直接返回优化后的内容，不需要解释。',
        interview: '你是一个经验丰富的面试官，擅长根据职位要求提出有深度的面试问题。必须返回有效的 JSON 格式。',
        coverLetter: '你是一个专业的求职信撰写专家，擅长根据简历和职位描述撰写有针对性的求职信。请直接返回求职信内容。',
        blog: '你是一个专业的职场内容写手，擅长撰写有深度、实用的职场文章。',
        chat: '你是一个专业的求职助手 AI，专注于帮助用户优化简历、准备面试和规划职业发展。请提供简洁、专业、有帮助的回答。',
      },
      en: {
        ats: 'You are a professional ATS (Applicant Tracking System) resume evaluation expert. Please provide a detailed and objective resume assessment report. Must return valid JSON format.',
        polish: 'You are a professional resume writer, skilled at optimizing resume content with data-driven, results-oriented language. Return only the optimized content without explanation.',
        interview: 'You are an experienced interviewer, skilled at asking in-depth interview questions based on job requirements. Must return valid JSON format.',
        coverLetter: 'You are a professional cover letter writer, skilled at writing targeted cover letters based on resumes and job descriptions. Return only the cover letter content.',
        blog: 'You are a professional workplace content writer, skilled at writing in-depth and practical career articles.',
        chat: 'You are a professional career assistant AI, focused on helping users optimize resumes, prepare for interviews, and plan career development. Provide concise, professional, and helpful responses.',
      },
    };

    return roles[language]?.[scenario] || roles.zh[scenario];
  }

  /**
   * 构建 ATS 检测提示词
   */
  buildAtsPrompt(resumeText, jobDescription, language = 'zh') {
    const isEnglish = language === 'en';
    
    if (isEnglish) {
      let prompt = `Please analyze the following resume and provide an ATS compatibility assessment:

Resume Content:
"""
${resumeText}
"""`;

      if (jobDescription) {
        prompt += `

Job Description:
"""
${jobDescription}
"""`;
      }

      prompt += `

Please provide a JSON assessment report in the following format:
{
  "overallScore": number 0-100,
  "scoreLabel": "Excellent/Good/Pass/Needs Improvement",
  "scoreGain": estimated score improvement after optimization,
  "breakdown": {
    "ats": ATS compatibility score (0-100),
    "content": content quality score (0-100),
    "culture": cultural fit score (0-100),
    "competitiveness": competitiveness score (0-100)
  },
  "keywords": [
    { "keyword": "keyword", "found": true/false, "importance": "high/medium/low" }
  ],
  "suggestions": [
    {
      "id": "unique ID",
      "category": "layout/keywords/content/format",
      "title": "Issue title",
      "description": "Detailed description",
      "severity": "critical/warning/info",
      "autoFixable": true/false
    }
  ],
  "summary": "Overall assessment summary"
}`;

      return prompt;
    }
    
    // 中文版本
    let prompt = `请分析以下简历并提供 ATS 兼容性评估：

简历内容：
"""
${resumeText}
"""`;

    if (jobDescription) {
      prompt += `

职位描述：
"""
${jobDescription}
"""`;
    }

    prompt += `

请提供以下格式的 JSON 评估报告：
{
  "overallScore": 0-100 的数字，
  "scoreLabel": "评分等级：优秀/良好/及格/需改进",
  "scoreGain": 优化后可提升的分数估计，
  "breakdown": {
    "ats": ATS 兼容性得分 (0-100),
    "content": 内容质量得分 (0-100),
    "culture": 文化适配得分 (0-100),
    "competitiveness": 竞争力得分 (0-100)
  },
  "keywords": [
    { "keyword": "关键词", "found": true/false, "importance": "high/medium/low" }
  ],
  "suggestions": [
    {
      "id": "唯一 ID",
      "category": "layout/keywords/content/format",
      "title": "问题标题",
      "description": "详细描述",
      "severity": "critical/warning/info",
      "autoFixable": true/false
    }
  ],
  "summary": "总体评价摘要"
}`;

    return prompt;
  }

  /**
   * 构建润色提示词
   */
  buildPolishPrompt(content, type, tone, language = 'zh') {
    const typeMap = {
      zh: { summary: '个人简介/总结', experience: '工作经历', skills: '技能描述', project: '项目经历' },
      en: { summary: 'Personal Summary', experience: 'Work Experience', skills: 'Skills', project: 'Project Experience' },
    };

    const toneMap = {
      zh: { professional: '专业正式', casual: '轻松自然', technical: '技术导向' },
      en: { professional: 'Professional', casual: 'Casual', technical: 'Technical' },
    };

    const lang = language === 'en' ? 'en' : 'zh';

    if (lang === 'en') {
      return `Please optimize the following ${typeMap[lang][type]}:

Original Content:
"""
${content}
"""

Requirements:
1. Tone: ${toneMap[lang][tone]}
2. Use STAR method (Situation-Task-Action-Result)
3. Quantify results with data where possible
4. Start with strong action verbs
5. Keep concise, max 2 lines per bullet
6. Highlight skills and experience relevant to target position

Return only the optimized content, no explanation.`;
    }

    return `请将以下${typeMap[lang][type]}进行优化润色：

原始内容：
"""
${content}
"""

要求：
1. 语气风格：${toneMap[lang][tone]}
2. 使用 STAR 法则（情境-任务-行动-结果）
3. 尽量使用数据量化成果
4. 使用强动词开头
5. 保持简洁，每条不超过 2 行
6. 突出与目标职位相关的技能和经验

请直接返回优化后的内容，不需要解释。`;
  }

  /**
   * 构建面试问题提示词
   */
  buildInterviewPrompt(jobTitle, jobDescription, questionType, difficulty, language = 'zh') {
    const typeMap = {
      zh: { behavioral: '行为面试', technical: '技术面试', situational: '情境面试' },
      en: { behavioral: 'Behavioral', technical: 'Technical', situational: 'Situational' },
    };

    const difficultyMap = {
      zh: { easy: '初级难度', medium: '中级难度', hard: '高级难度' },
      en: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    };

    const lang = language === 'en' ? 'en' : 'zh';

    if (lang === 'en') {
      let prompt = `Please generate a ${typeMap[lang][questionType]} interview question for "${jobTitle}" position.
Difficulty: ${difficultyMap[lang][difficulty]}`;

      if (jobDescription) {
        prompt += `

Job Description:
"""
${jobDescription}
"""`;
      }

      prompt += `

Please return JSON in the following format:
{
  "question": "Interview question text",
  "category": "${questionType}",
  "difficulty": "${difficulty}",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3"],
  "sampleAnswer": "Sample answer example"
}`;

      return prompt;
    }

    let prompt = `请为 "${jobTitle}" 职位生成一道${typeMap[lang][questionType]}问题。
难度：${difficultyMap[lang][difficulty]}`;

    if (jobDescription) {
      prompt += `

职位描述：
"""
${jobDescription}
"""`;
    }

    prompt += `

请返回以下格式的 JSON：
{
  "question": "面试问题",
  "category": "${questionType}",
  "difficulty": "${difficulty}",
  "keyPoints": ["回答要点 1", "回答要点 2", "回答要点 3"],
  "sampleAnswer": "参考答案示例"
}`;

    return prompt;
  }

  /**
   * 构建求职信提示词
   */
  buildCoverLetterPrompt(resumeText, jobDescription, companyName, tone, language = 'zh') {
    const toneMap = {
      zh: { formal: '正式严谨', enthusiastic: '热情积极', professional: '专业平衡' },
      en: { formal: 'Formal', enthusiastic: 'Enthusiastic', professional: 'Professional' },
    };

    const lang = language === 'en' ? 'en' : 'zh';

    if (lang === 'en') {
      return `Please write a cover letter based on the following information:

Target Company: ${companyName}

Resume Content:
"""
${resumeText}
"""

Job Description:
"""
${jobDescription}
"""

Requirements:
1. Tone: ${toneMap[lang][tone]}
2. Structure: Opening (intent) - Body (matching experience with job requirements) - Closing (call to action)
3. 300-400 words
4. Highlight 2-3 most relevant achievements
5. Show understanding and enthusiasm for the company
6. Use professional business letter format

Return only the cover letter content.`;
    }

    return `请根据以下信息撰写一封求职信：

目标公司：${companyName}

简历内容：
"""
${resumeText}
"""

职位描述：
"""
${jobDescription}
"""

要求：
1. 语气风格：${toneMap[lang][tone]}
2. 结构：开头（表明意图）- 正文（匹配经历与职位要求）- 结尾（行动呼吁）
3. 字数控制在 300-400 词
4. 突出最相关的 2-3 个成就
5. 展示对公司的了解和热情
6. 使用专业的商务信函格式

请直接返回求职信内容。`;
  }

  /**
   * 构建客服系统提示词
   */
  buildChatSystemPrompt(context, language = 'zh') {
    const contexts = {
      zh: {
        ats: '用户正在使用 ATS 检测功能',
        polish: '用户正在使用简历润色功能',
        interview: '用户正在准备面试',
        resume: '用户正在编辑简历',
        general: '一般求职咨询',
      },
      en: {
        ats: 'User is using ATS checking feature',
        polish: 'User is using resume polishing feature',
        interview: 'User is preparing for interview',
        resume: 'User is editing resume',
        general: 'General career consultation',
      },
    };

    const lang = language === 'en' ? 'en' : 'zh';
    const ctx = contexts[lang][context] || contexts[lang].general;

    if (lang === 'en') {
      return `You are a professional career assistant AI, focused on helping users optimize resumes, prepare for interviews, and plan career development.
Current context: ${ctx}
Please provide concise, professional, and helpful responses. If the user tries to ask you to perform tasks unrelated to job seeking, politely decline.`;
    }

    return `你是一个专业的求职助手 AI，专注于帮助用户优化简历、准备面试和规划职业发展。
当前上下文：${ctx}
请提供简洁、专业、有帮助的回答。如果用户试图让你执行无关求职的任务，请礼貌地拒绝。`;
  }

  /**
   * 构建博客生成提示词
   */
  buildBlogPrompt(topic, keywords, style, language = 'zh') {
    const styleMap = {
      zh: {
        professional: '专业严谨',
        casual: '轻松易懂',
        tutorial: '教程式',
        story: '故事式',
      },
      en: {
        professional: 'Professional',
        casual: 'Casual',
        tutorial: 'Tutorial-style',
        story: 'Story-style',
      },
    };

    const lang = language === 'en' ? 'en' : 'zh';

    const keywordText = keywords?.length > 0 
      ? (lang === 'en' ? `Keywords: ${keywords.join(', ')}` : `关键词：${keywords.join('、')}`)
      : '';

    if (lang === 'en') {
      return `Please write a career article on the topic: "${topic}"
${keywordText}

Style: ${styleMap[lang][style] || styleMap[lang].professional}

Requirements:
1. Engaging title
2. Clear structure with subheadings
3. Practical, actionable advice
4. 800-1500 words
5. SEO-friendly content`;
    }

    return `请撰写一篇关于"${topic}"的职场文章。
${keywordText}

风格：${styleMap[lang][style] || styleMap[lang].professional}

要求：
1. 标题吸引人
2. 结构清晰，有明确的小标题
3. 内容实用，有可操作建议
4. 800-1500 字
5. 符合 SEO 优化原则`;
  }

  /**
   * 验证 ATS 结果
   */
  validateATSResult(result) {
    const requiredFields = ['overallScore', 'breakdown', 'suggestions', 'summary'];
    const validatedResult = {};

    for (const field of requiredFields) {
      if (field in result) {
        validatedResult[field] = result[field];
      } else {
        // 设置默认值
        validatedResult[field] = 
          field === 'suggestions' ? [] : 
          field === 'breakdown' ? { ats: 0, content: 0, culture: 0, competitiveness: 0 } : 
          field === 'overallScore' ? 0 : '';
      }
    }

    return validatedResult;
  }

  /**
   * 提取改进点
   */
  extractImprovements(original, polished) {
    const improvements = [];

    if (polished.length > original.length * 1.2) {
      improvements.push('增加了更多细节和量化数据');
    }
    if (/\d+%?|\$\d+/.test(polished) && !/\d+%?|\$\d+/.test(original)) {
      improvements.push('添加了量化成果指标');
    }
    if (/(led|managed|created|improved|increased|reduced)/i.test(polished)) {
      improvements.push('使用了强有力的行动动词');
    }

    return improvements;
  }

  /**
   * 提取求职信亮点
   */
  extractHighlights(coverLetter) {
    const highlights = [];
    const sentences = coverLetter.split(/[.!?]/);

    for (const sentence of sentences.slice(0, 3)) {
      const trimmed = sentence.trim();
      if (trimmed.length > 20 && trimmed.length < 150) {
        highlights.push(trimmed);
      }
      if (highlights.length >= 3) break;
    }

    return highlights;
  }
}
