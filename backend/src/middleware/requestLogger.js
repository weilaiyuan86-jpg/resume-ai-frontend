/**
 * 请求日志中间件
 * Request Logger Middleware
 */

export const requestLogger = (req, res, next) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logData = {
      timestamp,
      method: req.method,
      path: req.path,
      query: req.query,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent'),
      ip: req.ip || req.socket.remoteAddress,
    };

    // 根据状态码选择日志级别
    if (res.statusCode >= 500) {
      console.error('❌ Server Error:', logData);
    } else if (res.statusCode >= 400) {
      console.warn('⚠️ Client Error:', logData);
    } else {
      console.log('✅ Request:', logData);
    }
  });

  next();
};
