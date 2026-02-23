/**
 * 测试权益定义 API
 * 使用方法：node test_api.js
 */

const API_URL = 'http://localhost:3001/api/admin/entitlements';
const TOKEN = process.env.ADMIN_TOKEN || 'your_token_here';

async function testAPI() {
  console.log('=== 测试权益定义 API ===\n');

  // 测试 1: 获取配置
  console.log('1. 测试 GET /config');
  try {
    const configRes = await fetch(`${API_URL}/config`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
      },
    });
    const configData = await configRes.json();
    console.log('配置数量:', configData.data?.definitions?.length || 0);
    console.log('权益列表:', configData.data?.definitions?.map(d => d.key).join(', ') || '无');
  } catch (error) {
    console.error('获取配置失败:', error.message);
  }

  console.log('\n---\n');

  // 测试 2: 创建权益定义
  console.log('2. 测试 POST /definitions (创建)');
  try {
    const createRes = await fetch(`${API_URL}/definitions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: `test_${Date.now()}`,
        name: `测试功能 ${Date.now()}`,
        nameEn: `Test Feature ${Date.now()}`,
        description: '这是一个测试功能',
        unit: '次',
        resetPeriod: 'monthly',
        defaultLimits: {
          free: 3,
          pro: -1,
          career: -1,
        },
      }),
    });
    const createData = await createRes.json();
    console.log('创建结果:', createData);
    console.log('Status:', createRes.status);
  } catch (error) {
    console.error('创建失败:', error.message);
  }

  console.log('\n=== 测试完成 ===');
}

testAPI().catch(console.error);
