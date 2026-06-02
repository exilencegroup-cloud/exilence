import { z } from 'zod';

// Common validation schemas
export const uuidSchema = z.string().uuid('Invalid ID format');

export const emailSchema = z.string().email('Invalid email format').max(255);

export const nameSchema = z.string().min(1, 'Name is required').max(100, 'Name too long');

// Meeting completion schema
export const MeetingCompleteSchema = z.object({
  meetingId: uuidSchema,
  leadId: uuidSchema.optional(),
  duration: z.number().int().min(1, 'Duration must be at least 1 minute').max(480, 'Duration cannot exceed 8 hours').optional(),
  notes: z.string().max(5000, 'Notes too long').optional(),
  outcome: z.enum(['qualified', 'follow_up', 'not_interested', 'needs_info', 'no_show'])
    .refine((val) => ['qualified', 'follow_up', 'not_interested', 'needs_info', 'no_show'].includes(val), {
      message: 'Invalid outcome type'
    }),
  nextSteps: z.string().max(1000, 'Next steps too long').optional(),
  recordingUrl: z.string().url('Invalid URL format').max(1000).optional(),
});

export type MeetingCompleteInput = z.infer<typeof MeetingCompleteSchema>;

// Quote generation schema
export const QuoteGenerateSchema = z.object({
  leadId: uuidSchema,
  meetingId: uuidSchema.optional(),
  customItems: z.array(z.object({
    name: z.string().min(1).max(200),
    description: z.string().max(1000),
    quantity: z.number().int().min(1),
    unit_price: z.number().min(0),
  })).optional(),
});

export type QuoteGenerateInput = z.infer<typeof QuoteGenerateSchema>;

// Quote tracking schema
export const QuoteTrackSchema = z.object({
  quoteId: uuidSchema,
  leadId: uuidSchema,
});

export type QuoteTrackInput = z.infer<typeof QuoteTrackSchema>;

// Contract creation schema
export const ContractCreateSchema = z.object({
  leadId: uuidSchema,
  quoteId: uuidSchema.optional(),
  templateId: uuidSchema.optional(),
});

export type ContractCreateInput = z.infer<typeof ContractCreateSchema>;

// Contract webhook schema
export const ContractWebhookSchema = z.object({
  event: z.enum(['signed', 'declined', 'viewed']),
  contractId: uuidSchema,
  envelopeId: z.string().max(100).optional(),
  reason: z.string().max(1000).optional(),
  signature: z.string().max(500).optional(),
  timestamp: z.string().datetime().optional(),
});

export type ContractWebhookInput = z.infer<typeof ContractWebhookSchema>;

// Meeting transcription schema
export const MeetingTranscribeSchema = z.object({
  meetingId: uuidSchema,
  transcript: z.string().max(50000, 'Transcript too long').optional(),
  recordingUrl: z.string().url('Invalid URL format').max(1000).optional(),
});

export type MeetingTranscribeInput = z.infer<typeof MeetingTranscribeSchema>;

// Lead creation schema
export const LeadCreateSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone_number: z.string().max(20).optional(),
  company: z.string().max(200).optional(),
  industry: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  revenue: z.string().max(50).optional(),
  intentScore: z.number().int().min(1).max(10).optional(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string().max(10000),
    timestamp: z.string().datetime().optional(),
  })).optional(),
  strategy: z.record(z.string(), z.any()).optional(),
  mainProblem: z.string().max(1000).optional(),
  product_name: z.string().max(100).optional(),
  product_type: z.string().max(100).optional(),
  source: z.string().max(50).default('chatbot'),
});

export type LeadCreateInput = z.infer<typeof LeadCreateSchema>;

// Meeting booking schema
export const MeetingBookSchema = z.object({
  leadId: uuidSchema,
  type: z.enum(['strategy_call', 'demo', 'consultation', 'follow_up']),
  scheduledAt: z.string().datetime('Invalid datetime format'),
});

export type MeetingBookInput = z.infer<typeof MeetingBookSchema>;

// Email sending schema
export const EmailSendSchema = z.object({
  to: z.union([emailSchema, z.array(emailSchema)]),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(50000),
  from: emailSchema.optional(),
  replyTo: emailSchema.optional(),
});

export type EmailSendInput = z.infer<typeof EmailSendSchema>;

// API key validation schema
export const ApiKeyAuthSchema = z.object({
  apiKey: z.string().min(10).max(500),
});

export type ApiKeyAuthInput = z.infer<typeof ApiKeyAuthSchema>;

// Sanitize helper for preventing injection
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

// Validate and sanitize
export function validateAndSanitizeString(input: string, maxLength: number = 1000): { valid: boolean; value?: string; error?: string } {
  if (!input || typeof input !== 'string') {
    return { valid: false, error: 'Input must be a string' };
  }
  
  if (input.length > maxLength) {
    return { valid: false, error: `Input exceeds maximum length of ${maxLength} characters` };
  }
  
  const sanitized = sanitizeString(input);
  return { valid: true, value: sanitized };
}
