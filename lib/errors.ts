/**
 * Centralized error handling
 * Provides consistent error types and response formatting
 */

import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { logger } from './logger';

export enum ErrorCode {
  // Validation errors (400)
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_INPUT = 'INVALID_INPUT',

  // Authentication/Authorization errors (401, 403)
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',

  // Resource errors (404, 409)
  NOT_FOUND = 'NOT_FOUND',
  ALREADY_EXISTS = 'ALREADY_EXISTS',
  CONFLICT = 'CONFLICT',

  // Business logic errors (400, 422)
  BUSINESS_RULE_VIOLATION = 'BUSINESS_RULE_VIOLATION',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INVALID_STATUS_TRANSITION = 'INVALID_STATUS_TRANSITION',
  LISTING_NOT_AVAILABLE = 'LISTING_NOT_AVAILABLE',

  // System errors (500)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
}

export interface ErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: any;
    timestamp: string;
    path?: string;
  };
}

/**
 * Base application error class
 */
export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
    public statusCode: number = 500,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON(): ErrorResponse {
    return {
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
        timestamp: new Date().toISOString(),
      },
    };
  }
}

/**
 * Validation error (400)
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(ErrorCode.VALIDATION_ERROR, message, 400, details);
    this.name = 'ValidationError';
  }
}

/**
 * Not found error (404)
 */
export class NotFoundError extends AppError {
  constructor(resource: string, identifier?: string) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;
    super(ErrorCode.NOT_FOUND, message, 404);
    this.name = 'NotFoundError';
  }
}

/**
 * Conflict error (409)
 */
export class ConflictError extends AppError {
  constructor(message: string, details?: any) {
    super(ErrorCode.CONFLICT, message, 409, details);
    this.name = 'ConflictError';
  }
}

/**
 * Business rule violation error (422)
 */
export class BusinessRuleError extends AppError {
  constructor(message: string, details?: any) {
    super(ErrorCode.BUSINESS_RULE_VIOLATION, message, 422, details);
    this.name = 'BusinessRuleError';
  }
}

/**
 * Unauthorized error (401)
 */
export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(ErrorCode.UNAUTHORIZED, message, 401);
    this.name = 'UnauthorizedError';
  }
}

/**
 * Forbidden error (403)
 */
export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(ErrorCode.FORBIDDEN, message, 403);
    this.name = 'ForbiddenError';
  }
}

/**
 * Convert Zod errors to validation errors
 */
export function handleZodError(error: ZodError): ValidationError {
  const details = error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
    code: err.code,
  }));

  return new ValidationError('Validation failed', details);
}

/**
 * Centralized error handler for API routes
 * Usage: try { ... } catch (error) { return handleApiError(error); }
 */
export function handleApiError(error: unknown, path?: string): NextResponse {
  // Log the error
  logger.error('API error occurred', error as Error, { path });

  // Handle known error types
  if (error instanceof AppError) {
    const response = error.toJSON();
    if (path) response.error.path = path;
    return NextResponse.json(response, { status: error.statusCode });
  }

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    const validationError = handleZodError(error);
    const response = validationError.toJSON();
    if (path) response.error.path = path;
    return NextResponse.json(response, { status: validationError.statusCode });
  }

  // Handle Prisma errors
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as any;

    // Unique constraint violation
    if (prismaError.code === 'P2002') {
      const conflictError = new ConflictError(
        'A record with this value already exists',
        { fields: prismaError.meta?.target }
      );
      const response = conflictError.toJSON();
      if (path) response.error.path = path;
      return NextResponse.json(response, { status: conflictError.statusCode });
    }

    // Record not found
    if (prismaError.code === 'P2025') {
      const notFoundError = new NotFoundError('Resource');
      const response = notFoundError.toJSON();
      if (path) response.error.path = path;
      return NextResponse.json(response, { status: notFoundError.statusCode });
    }
  }

  // Handle unknown errors
  const internalError = new AppError(
    ErrorCode.INTERNAL_SERVER_ERROR,
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred'
      : (error as Error)?.message || 'Unknown error',
    500
  );

  const response = internalError.toJSON();
  if (path) response.error.path = path;
  return NextResponse.json(response, { status: 500 });
}

/**
 * Assert helper for business rules
 */
export function assert(condition: boolean, message: string, details?: any): asserts condition {
  if (!condition) {
    throw new BusinessRuleError(message, details);
  }
}

/**
 * Ensure resource exists or throw NotFoundError
 */
export function ensureExists<T>(
  resource: T | null | undefined,
  resourceName: string,
  identifier?: string
): asserts resource is T {
  if (!resource) {
    throw new NotFoundError(resourceName, identifier);
  }
}
