/**
 * Enhanced Error Handling System
 * 
 * Provides user-friendly error messages and retry mechanisms
 * Implements exponential backoff for resilient operations
 */

export interface AppError {
  code: string;
  message: string;
  userMessage: string;
  technicalDetails?: string;
  retryable: boolean;
  category: 'validation' | 'database' | 'ai' | 'network' | 'system';
}

export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
}

export class RetryableError extends Error {
  constructor(
    message: string,
    public retryAfter?: number,
    public category: string = 'general'
  ) {
    super(message);
    this.name = 'RetryableError';
  }
}

export class NonRetryableError extends Error {
  constructor(message: string, public category: string = 'general') {
    super(message);
    this.name = 'NonRetryableError';
  }
}

/**
 * Error code mappings with user-friendly messages
 */
const ERROR_CODES: Record<string, Omit<AppError, 'code'>> = {
  // Database Errors
  'DB_CONNECTION_FAILED': {
    message: 'Database connection failed',
    userMessage: 'We\'re having trouble connecting to our database. Please try again in a moment.',
    technicalDetails: 'Supabase connection timeout or authentication error',
    retryable: true,
    category: 'database'
  },
  'DB_QUERY_FAILED': {
    message: 'Database query failed',
    userMessage: 'Something went wrong while retrieving data. Please try again.',
    technicalDetails: 'SQL query execution error',
    retryable: true,
    category: 'database'
  },
  'DB_CONSTRAINT_VIOLATION': {
    message: 'Database constraint violation',
    userMessage: 'The data you submitted contains invalid information. Please check your input.',
    technicalDetails: 'Database constraint or validation error',
    retryable: false,
    category: 'database'
  },

  // AI Service Errors
  'AI_API_KEY_INVALID': {
    message: 'AI service API key is invalid',
    userMessage: 'Our AI service is temporarily unavailable. Please try again later.',
    technicalDetails: 'OpenAI API key authentication failed',
    retryable: false,
    category: 'ai'
  },
  'AI_RATE_LIMIT_EXCEEDED': {
    message: 'AI service rate limit exceeded',
    userMessage: 'We\'ve hit our AI service limit. Please wait a moment and try again.',
    technicalDetails: 'OpenAI API rate limit exceeded',
    retryable: true,
    category: 'ai'
  },
  'AI_GENERATION_FAILED': {
    message: 'AI content generation failed',
    userMessage: 'The AI couldn\'t generate content. Please try a different approach or contact support.',
    technicalDetails: 'OpenAI API generation error',
    retryable: true,
    category: 'ai'
  },

  // Validation Errors
  'VALIDATION_FAILED': {
    message: 'Content validation failed',
    userMessage: 'The generated content doesn\'t meet our quality standards. Please try again.',
    technicalDetails: 'Content validation rules not met',
    retryable: true,
    category: 'validation'
  },
  'SCHEMA_VALIDATION_FAILED': {
    message: 'Schema validation failed',
    userMessage: 'The data format is incorrect. Please check your input and try again.',
    technicalDetails: 'JSON schema validation error',
    retryable: false,
    category: 'validation'
  },

  // Network Errors
  'NETWORK_TIMEOUT': {
    message: 'Network request timeout',
    userMessage: 'The request took too long. Please check your connection and try again.',
    technicalDetails: 'HTTP request timeout',
    retryable: true,
    category: 'network'
  },
  'NETWORK_OFFLINE': {
    message: 'Network connection offline',
    userMessage: 'You appear to be offline. Please check your internet connection.',
    technicalDetails: 'No network connectivity detected',
    retryable: true,
    category: 'network'
  },

  // System Errors
  'ENVIRONMENT_MISSING': {
    message: 'Required environment variables missing',
    userMessage: 'System configuration error. Please contact support.',
    technicalDetails: 'Missing required environment variables',
    retryable: false,
    category: 'system'
  },
  'INTERNAL_ERROR': {
    message: 'Internal server error',
    userMessage: 'Something unexpected happened. Our team has been notified.',
    technicalDetails: 'Unhandled exception or system error',
    retryable: true,
    category: 'system'
  }
};

/**
 * Create a standardized error object
 */
export function createError(
  code: string,
  technicalDetails?: string,
  override?: Partial<AppError>
): AppError {
  const baseError = ERROR_CODES[code];
  
  if (!baseError) {
    // Unknown error - create a generic one
    return {
      code,
      message: `Unknown error: ${code}`,
      userMessage: 'An unexpected error occurred. Please try again or contact support.',
      technicalDetails,
      retryable: true,
      category: 'system'
    };
  }

  return {
    code,
    ...baseError,
    technicalDetails: technicalDetails || baseError.technicalDetails,
    ...override
  };
}

/**
 * Retry mechanism with exponential backoff
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  config: Partial<RetryConfig> = {},
  context?: string
): Promise<T> {
  const finalConfig: RetryConfig = {
    maxAttempts: 3,
    baseDelay: 1000,
    maxDelay: 30000,
    backoffFactor: 2,
    ...config
  };

  let lastError: Error;
  
  for (let attempt = 1; attempt <= finalConfig.maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry non-retryable errors
      if (error instanceof NonRetryableError) {
        throw error;
      }

      // Don't retry on the last attempt
      if (attempt === finalConfig.maxAttempts) {
        throw lastError;
      }

      // Calculate delay with exponential backoff
      const delay = Math.min(
        finalConfig.baseDelay * Math.pow(finalConfig.backoffFactor, attempt - 1),
        finalConfig.maxDelay
      );

      // Add jitter to prevent thundering herd
      const jitter = delay * 0.1 * Math.random();
      const finalDelay = delay + jitter;

      console.warn(
        `Attempt ${attempt}/${finalConfig.maxAttempts} failed${context ? ` for ${context}` : ''}. ` +
        `Retrying in ${Math.round(finalDelay)}ms...`,
        error
      );

      await new Promise(resolve => setTimeout(resolve, finalDelay));
    }
  }

  throw lastError!;
}

/**
 * Enhanced error handler for API routes
 */
export function handleApiError(error: unknown, context?: string): {
  status: number;
  body: AppError;
} {
  console.error(`API Error${context ? ` in ${context}` : ''}:`, error);

  // Handle known error types
  if (error instanceof NonRetryableError) {
    const appError = createError('VALIDATION_FAILED', error.message, {
      category: error.category as any,
      retryable: false
    });
    return { status: 400, body: appError };
  }

  if (error instanceof RetryableError) {
    const appError = createError('NETWORK_TIMEOUT', error.message, {
      category: error.category as any,
      retryable: true
    });
    return { status: 503, body: appError };
  }

  // Handle database errors
  if (error && typeof error === 'object' && 'code' in error) {
    const dbError = error as any;
    
    switch (dbError.code) {
      case 'PGRST301':
      case 'PGRST116':
        return { 
          status: 404, 
          body: createError('DB_QUERY_FAILED', 'Resource not found', { retryable: false }) 
        };
      case 'PGRST301':
        return { 
          status: 401, 
          body: createError('DB_CONNECTION_FAILED', 'Authentication failed', { retryable: false }) 
        };
      default:
        return { 
          status: 500, 
          body: createError('DB_QUERY_FAILED', dbError.message) 
        };
    }
  }

  // Handle OpenAI errors
  if (error && typeof error === 'object' && 'status' in error) {
    const openaiError = error as any;
    
    switch (openaiError.status) {
      case 401:
        return { 
          status: 500, 
          body: createError('AI_API_KEY_INVALID', 'OpenAI API key invalid') 
        };
      case 429:
        return { 
          status: 429, 
          body: createError('AI_RATE_LIMIT_EXCEEDED', 'OpenAI rate limit exceeded') 
        };
      default:
        return { 
          status: 500, 
          body: createError('AI_GENERATION_FAILED', openaiError.message) 
        };
    }
  }

  // Default error handling
  const appError = createError('INTERNAL_ERROR', String(error));
  return { status: 500, body: appError };
}

/**
 * Log error with context and user information
 */
export function logError(
  error: AppError | Error | string,
  context: string,
  userId?: string,
  additionalData?: Record<string, any>
): void {
  const logData = {
    timestamp: new Date().toISOString(),
    context,
    userId,
    error: error instanceof Error ? error.message : error,
    stack: error instanceof Error ? error.stack : undefined,
    additionalData,
    level: 'error'
  };

  console.error('Application Error:', JSON.stringify(logData, null, 2));
  
  // In production, you might want to send this to an error tracking service
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry.captureException(error, { extra: logData });
  }
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: Error): boolean {
  if (error instanceof NonRetryableError) return false;
  if (error instanceof RetryableError) return true;
  
  // Check error message patterns
  const retryablePatterns = [
    /timeout/i,
    /network/i,
    /connection/i,
    /rate limit/i,
    /temporary/i
  ];
  
  return retryablePatterns.some(pattern => pattern.test(error.message));
}
