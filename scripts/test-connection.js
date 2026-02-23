#!/usr/bin/env node
/**
 * API 连接诊断脚本
 * 用于测试前后端连接是否正常
 */

const http = require('http');

const FRONTEND_PORT = 5173;
const BACKEND_PORT = 3001;

function makeRequest(options) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    req.end();
  });
}

async function testBackend() {
  console.log('\n📍 测试后端服务...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: BACKEND_PORT,
      path: '/health',
      method: 'GET'
    });
    
    if (response.statusCode === 200) {
      console.log('✅ 后端服务正常');
      console.log('   响应:', response.body);
      return true;
    } else {
      console.log('❌ 后端返回异常状态码:', response.statusCode);
      return false;
    }
  } catch (err) {
    console.log('❌ 后端连接失败:', err.message);
    console.log('   请检查后端是否已启动: cd backend && npm run dev');
    return false;
  }
}

async function testBackendApi() {
  console.log('\n📍 测试后端 API 端点...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: BACKEND_PORT,
      path: '/api/test',
      method: 'GET'
    });
    
    if (response.statusCode === 200) {
      console.log('✅ API 端点正常');
      console.log('   响应:', response.body);
      return true;
    } else {
      console.log('❌ API 端点返回异常:', response.statusCode);
      console.log('   响应:', response.body.substring(0, 200));
      return false;
    }
  } catch (err) {
    console.log('❌ API 端点连接失败:', err.message);
    return false;
  }
}

async function testBackendLogin() {
  console.log('\n📍 测试后端登录接口...');
  try {
    const postData = JSON.stringify({
      email: 'zhangyang_0105@qq.com',
      password: 'Zy929931114@'
    });
    
    const response = await makeRequest({
      hostname: 'localhost',
      port: BACKEND_PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    });
    
    console.log('   状态码:', response.statusCode);
    console.log('   Content-Type:', response.headers['content-type']);
    console.log('   响应:', response.body.substring(0, 200));
    
    if (response.headers['content-type']?.includes('application/json')) {
      console.log('✅ 登录接口返回 JSON');
      return true;
    } else {
      console.log('❌ 登录接口未返回 JSON');
      return false;
    }
  } catch (err) {
    console.log('❌ 登录接口连接失败:', err.message);
    return false;
  }
}

async function testFrontendProxy() {
  console.log('\n📍 测试前端代理...');
  try {
    const response = await makeRequest({
      hostname: 'localhost',
      port: FRONTEND_PORT,
      path: '/api/test',
      method: 'GET'
    });
    
    console.log('   状态码:', response.statusCode);
    console.log('   Content-Type:', response.headers['content-type']);
    
    if (response.headers['content-type']?.includes('application/json')) {
      console.log('✅ 前端代理正常，返回 JSON');
      console.log('   响应:', response.body.substring(0, 200));
      return true;
    } else {
      console.log('❌ 前端代理返回非 JSON');
      console.log('   响应:', response.body.substring(0, 500));
      return false;
    }
  } catch (err) {
    console.log('❌ 前端连接失败:', err.message);
    console.log('   请检查前端是否已启动: npm run dev');
    return false;
  }
}

async function main() {
  console.log('🔍 EvalShare API 连接诊断');
  console.log('========================');
  
  const results = {
    backend: await testBackend(),
    backendApi: await testBackendApi(),
    backendLogin: await testBackendLogin(),
    frontendProxy: await testFrontendProxy()
  };
  
  console.log('\n📊 诊断结果');
  console.log('========================');
  
  if (results.backend && results.backendApi && results.backendLogin) {
    console.log('✅ 后端服务正常');
  } else {
    console.log('❌ 后端服务异常');
    console.log('   请执行: cd backend && npm run dev');
  }
  
  if (results.frontendProxy) {
    console.log('✅ 前端代理正常');
  } else {
    console.log('❌ 前端代理异常');
    console.log('   1. 检查 .env 文件: VITE_API_URL=/api');
    console.log('   2. 重启前端: Ctrl+C && npm run dev');
  }
  
  console.log('\n💡 如果问题仍然存在:');
  console.log('   1. 访问测试页面: http://localhost:5173/test-api.html');
  console.log('   2. 查看浏览器控制台 (F12) 的 Network 标签');
  console.log('   3. 查看后端控制台日志');
}

main().catch(console.error);
