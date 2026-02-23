/**
 * 全局错误处理中间件
 * Global Error Handler Middleware
 */

import { ErrorCode } from '../types/errorCodes.js';

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // 自定义应用错误
  if (err.code && Object.values(ErrorCode).includes(err.code)) {
    const statusCode = err.statusCode || getStatusCode(err.code);
    return res.status(statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  // OpenAI API 错误
  if (err.name === 'APIError' || err.type?.includes('openai')) {
    return res.status(503).json({
      success: false,
      error: {
        code: ErrorCode.AI_PROCESSING_FAILED,
        message: 'AI 服务暂时不可用，请稍后再试',
      },
    });
  }

  // 验证错误 (Zod)
  if (err.name === 'ZodError') {
    const details = err.errors?.reduce((acc, error) => {
      const path = error.path.join('.');
      if (!acc[path]) acc[path] = [];
      acc[path].push(error.message);
      return acc;
    }, {});

    return res.status(400).json({
      success: false,
      error: {
        code: ErrorCode.VALIDATION_ERROR,
        message: '请求参数验证失败',
        details,
      },
    });
  }

  // JWT 错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ErrorCode.UNAUTHORIZED,
        message: '无效的认证令牌',
      },
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ErrorCode.TOKEN_EXPIRED,
        message: '认证令牌已过期',
      },
    });
  }

  // 默认服务器错误
  const isDev = process.env.NODE_ENV === 'development';
  res.status(500).json({
    success: false,
    error: {
      code: ErrorCode.INTERNAL_ERROR,
      message: isDev ? err.message : '服务器内部错误',
      ...(isDev && { stack: err.stack }),
    },
  });
};

function getStatusCode(errorCode) {
  const statusMap = {
    [ErrorCode.UNAUTHORIZED]: 401,
    [ErrorCode.FORBIDDEN]: 403,
    [ErrorCode.TOKEN_EXPIRED]: 401,
    [ErrorCode.BAD_REQUEST]: 400,
    [ErrorCode.VALIDATION_ERROR]: 400,
    [ErrorCode.RATE_LIMITED]: 429,
    [ErrorCode.NOT_FOUND]: 404,
    [ErrorCode.CONFLICT]: 409,
    [ErrorCode.INTERNAL_ERROR]: 500,
    [ErrorCode.SERVICE_UNAVAILABLE]: 503,
    [ErrorCode.INSUFFICIENT_CREDITS]: 402,
    [ErrorCode.UPLOAD_FAILED]: 400,
    [ErrorCode.AI_PROCESSING_FAILED]: 503,
  };
  return statusMap[errorCode] || 500;
}
