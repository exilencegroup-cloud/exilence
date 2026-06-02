/**
 * Environment Variable Validation
 * 
 * Validates all required environment variables at startup
 * Provides clear error messages for missing configuration
 */

interface EnvVarConfig {
  name: string;
  required: boolean;
  description: string;
  category: 'database' | 'ai' | 'analytics' | 'external';
}

const ENV_VARS: EnvVarConfig[] = [
  // Database
  {
    name: 'NEXT_PUBLIC_SUPABASE_URL',
    required: true,
    description: 'Supabase database URL',
    category: 'database'
  },
  {
    name: 'SUPABASE_SERVICE_ROLE_KEY',
    required: true,
    description: 'Supabase service role key for admin operations',
    category: 'database'
  },
  {
    name: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    required: true,
    description: 'Supabase anonymous key for client operations',
    category: 'database'
  },
  
  // AI Services
  {
    name: 'OPENAI_API_KEY',
    required: true,
    description: 'OpenAI API key for content generation',
    category: 'ai'
  },
  
  // Analytics
  {
    name: 'NEXT_PUBLIC_GA_ID',
    required: false,
    description: 'Google Analytics measurement ID',
    category: 'analytics'
  },
  
  // External Services
  {
    name: 'EMAIL_API_KEY',
    required: false,
    description: 'Email service API key (Resend)',
    category: 'external'
  },
  {
    name: 'DISCORD_BOT_TOKEN',
    required: false,
    description: 'Discord bot token for notifications',
    category: 'external'
  },
  {
    name: 'UPSTASH_REDIS_REST_URL',
    required: false,
    description: 'Upstash Redis REST URL',
    category: 'external'
  },
  {
    name: 'UPSTASH_REDIS_REST_TOKEN',
    required: false,
    description: 'Upstash Redis REST token',
    category: 'external'
  }
];

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  missing: string[];
  configured: string[];
}

/**
 * Validate all environment variables
 */
export function validateEnvironment(): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const missing: string[] = [];
  const configured: string[] = [];

  // Group by category for better error reporting
  const categories = ENV_VARS.reduce((acc, envVar) => {
    if (!acc[envVar.category]) {
      acc[envVar.category] = [];
    }
    acc[envVar.category].push(envVar);
    return acc;
  }, {} as Record<string, EnvVarConfig[]>);

  // Validate each category
  Object.entries(categories).forEach(([category, vars]) => {
    const categoryErrors: string[] = [];
    const categoryConfigured: string[] = [];

    vars.forEach(envVar => {
      const value = process.env[envVar.name];
      
      if (!value || value.trim() === '') {
        if (envVar.required) {
          categoryErrors.push(envVar.name);
          missing.push(envVar.name);
        } else {
          warnings.push(`Optional ${category} variable not set: ${envVar.name} (${envVar.description})`);
        }
      } else {
        categoryConfigured.push(envVar.name);
        configured.push(envVar.name);
      }
    });

    if (categoryErrors.length > 0) {
      errors.push(
        `❌ ${category.toUpperCase()}: Missing required variables: ${categoryErrors.join(', ')}\n` +
        `   Description: ${vars.find(v => v.name === categoryErrors[0])?.description}`
      );
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    missing,
    configured
  };
}

/**
 * Get environment configuration status
 */
export function getEnvironmentStatus(): {
  database: 'configured' | 'partial' | 'missing';
  ai: 'configured' | 'missing';
  analytics: 'configured' | 'missing';
  external: 'configured' | 'partial' | 'missing';
} {
  const status = {
    database: 'configured' as 'configured' | 'partial' | 'missing',
    ai: 'configured' as 'configured' | 'missing',
    analytics: 'configured' as 'configured' | 'missing',
    external: 'configured' as 'configured' | 'partial' | 'missing'
  };

  // Check database
  const dbVars = ['NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'];
  const dbConfigured = dbVars.filter(v => process.env[v]).length;
  if (dbConfigured === 0) status.database = 'missing';
  else if (dbConfigured < dbVars.length) status.database = 'partial';

  // Check AI
  status.ai = process.env.OPENAI_API_KEY ? 'configured' : 'missing';

  // Check analytics
  status.analytics = process.env.NEXT_PUBLIC_GA_ID ? 'configured' : 'missing';

  // Check external services
  const externalVars = ['EMAIL_API_KEY', 'DISCORD_BOT_TOKEN', 'UPSTASH_REDIS_REST_URL'];
  const externalConfigured = externalVars.filter(v => process.env[v]).length;
  if (externalConfigured === 0) status.external = 'missing';
  else if (externalConfigured < externalVars.length) status.external = 'partial';

  return status;
}

/**
 * Validate environment and throw detailed error if invalid
 */
export function requireValidEnvironment(): void {
  const validation = validateEnvironment();
  
  if (!validation.valid) {
    const errorMessage = [
      '\n🚨 ENVIRONMENT VALIDATION FAILED\n',
      '=====================================\n',
      ...validation.errors,
      '\n⚠️  Warnings:\n',
      ...validation.warnings.map(w => `  - ${w}`),
      '\n💡 To fix these issues:\n',
      '  1. Copy .env.example to .env.local\n',
      '  2. Add the missing environment variables\n',
      '  3. Restart the development server\n',
      '\n📋 Required variables:\n',
      ...ENV_VARS.filter(v => v.required).map(v => `  - ${v.name}: ${v.description}`),
      '\n=====================================\n'
    ].join('\n');

    const shouldThrow =
      process.env.STRICT_ENV_VALIDATION === 'true' ||
      (process.env.NODE_ENV === 'development' && !process.env.VERCEL);

    if (!shouldThrow) {
      console.warn(errorMessage);
      return;
    }

    throw new Error(errorMessage);
  }
}

/**
 * Runtime check for critical services
 */
export async function validateServices(): Promise<{
  database: boolean;
  ai: boolean;
  errors: string[];
}> {
  const errors: string[] = [];
  let database = false;
  let ai = false;

  // Test database connection
  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    
    // Simple health check
    const { error } = await supabase.from('ai_case_studies').select('count').limit(1);
    database = !error;
    if (error) errors.push(`Database connection failed: ${error.message}`);
  } catch (error) {
    errors.push(`Database validation failed: ${String(error)}`);
  }

  // Test AI service
  try {
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!,
    });
    
    // Simple API call test
    await openai.models.list();
    ai = true;
  } catch (error) {
    errors.push(`AI service validation failed: ${String(error)}`);
  }

  return {
    database,
    ai,
    errors
  };
}
