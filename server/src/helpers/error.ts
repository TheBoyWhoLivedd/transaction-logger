import { Response } from 'express';
import logger from '../utils/logger';

export enum HttpStatusCode {
  OK = 200,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER = 500,
}

interface ErrorResponse {
  status: string;
  statusCode: number;
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
}

export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly isOperational: boolean;
  public readonly context?: Record<string, unknown>;

  constructor(statusCode: HttpStatusCode, message: string, isOperational = true, context?: Record<string, unknown>) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const handleError = (err: AppError | Error, res: Response): void => {
  if (err instanceof AppError) {
    const response: ErrorResponse = {
      status: 'error',
      statusCode: err.statusCode,
      message: err.message,
      context: err.context,
    };

    if (process.env.NODE_ENV === 'development') {
      response.stack = err.stack;
    }

    logger.error('Operational Error:', {
      error: response,
      stack: err.stack,
    });

    res.status(err.statusCode).json(response);
    return;
  }

  // For unexpected errors
  const response: ErrorResponse = {
    status: 'error',
    statusCode: HttpStatusCode.INTERNAL_SERVER,
    message: 'Internal server error',
  };

  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  logger.error('Unexpected Error:', {
    error: err,
    stack: err.stack,
  });

  res.status(HttpStatusCode.INTERNAL_SERVER).json(response);
};

// Error type guards
export const isAppError = (error: unknown): error is AppError => {
  return error instanceof AppError;
};

export const isTrustedError = (error: Error): boolean => {
  if (error instanceof AppError) {
    return error.isOperational;
  }
  return false;
};
