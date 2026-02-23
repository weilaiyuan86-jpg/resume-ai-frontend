import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 安全地转义 HTML 特殊字符
 * 防止 XSS 攻击
 */
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * 安全地替换文本中的模式为 HTML 标签
 * 只允许白名单中的标签
 */
export function safeHighlight(
  text: string,
  pattern: RegExp,
  tagName: 'strong' | 'em' | 'b' | 'i' | 'span' = 'strong'
): string {
  // 首先转义所有 HTML
  const escaped = escapeHtml(text);
  // 然后在转义后的文本中安全地替换
  const wrapper = `<${tagName}>$1</${tagName}>`;
  return escaped.replace(pattern, wrapper);
}
