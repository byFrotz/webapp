import { ZodError } from 'zod';
import { ForbiddenError } from './rbac';

export class ApiError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function handleError(error: unknown) {
  console.error('Server error:', error);

  if (error instanceof ApiError) {
    return {
      error: {
        code: error.code,
        message: error.message,
        statusCode: error.statusCode
      }
    };
  }

  if (error instanceof ForbiddenError) {
    return {
      error: {
        code: error.code,
        message: error.message,
        statusCode: error.statusCode
      }
    };
  }

  if (error instanceof ZodError) {
    return {
      error: {
        code: 'VALIDATION',
        message: 'Validation failed',
        statusCode: 400,
        details: error.errors
      }
    };
  }

  // Generic error (don't expose internals)
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Something went wrong',
      statusCode: 500
    }
  };
}
