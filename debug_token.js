/**
 * 权益配置页面 - 调试版本
 * 用于诊断 Token 问题
 */

// 在浏览器 Console 中运行以下代码检查 Token

console.log('=== Token 诊断 ===');
console.log('1. 检查 localStorage 中的 token:');
const token = localStorage.getItem('token');
console.log('   Token:', token ? token.substring(0, 50) + '...' : 'NULL');
console.log('   长度:', token?.length || 0);

console.log('\n2. 检查用户信息:');
const user = localStorage.getItem('user');
console.log('   User:', user ? JSON.parse(user) : 'NULL');

console.log('\n3. 测试 API 请求:');
if (token) {
  fetch('/api/admin/entitlements/config', {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  })
  .then(r => {
    console.log('   响应状态:', r.status);
    if (r.status === 401) {
      console.log('   ❌ 401 Unauthorized - Token 无效或过期');
      console.log('   建议：重新登录或刷新 token');
    } else if (r.status === 200) {
      console.log('   ✅ 成功！');
    }
    return r.json();
  })
  .then(d => console.log('   响应数据:', d))
  .catch(e => console.log('   ❌ 错误:', e.message));
} else {
  console.log('   ❌ 未找到 Token，请先登录');
}

console.log('\n=== 诊断完成 ===');
