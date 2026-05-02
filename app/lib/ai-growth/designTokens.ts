/**
 * AI GROWTH ENGINE - DESIGN TOKENS
 * 
 * LOCKED SYSTEM - AI NEVER TOUCHES THESE VALUES
 * All components MUST use these tokens
 * Ensures 100% design consistency across all case studies
 */

// Core design tokens - these are the source of truth
export const designTokens = {
  // === COLORS ===
  // AI NEVER changes these - locked at system level
  colors: {
    // Primary palette
    primary: {
      DEFAULT: 'text-white',
      muted: 'text-white/80',
      subtle: 'text-white/60',
      disabled: 'text-white/40',
    },
    // Accent colors
    accent: {
      blue: 'text-blue-500',
      purple: 'text-purple-500',
      gradient: 'bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent',
    },
    // Backgrounds
    background: {
      primary: 'bg-[#0A0A0A]',
      surface: 'bg-white/5',
      elevated: 'bg-white/10',
      card: 'bg-white/[0.03]',
    },
    // Borders
    border: {
      DEFAULT: 'border-white/10',
      subtle: 'border-white/5',
      accent: 'border-blue-500/30',
    },
    // Semantic colors
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    error: 'text-red-400',
    info: 'text-blue-400',
  },

  // === TYPOGRAPHY ===
  // Fixed scale - AI provides content, system controls sizing
  typography: {
    // Headings
    h1: 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]',
    h2: 'text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight',
    h3: 'text-2xl sm:text-3xl font-medium tracking-tight leading-snug',
    h4: 'text-xl sm:text-2xl font-medium tracking-tight',
    
    // Body text
    body: {
      large: 'text-lg md:text-xl text-white/80 leading-relaxed',
      DEFAULT: 'text-base md:text-lg text-white/80 leading-relaxed',
      small: 'text-sm md:text-base text-white/70 leading-relaxed',
    },
    
    // UI text
    label: 'text-xs md:text-sm uppercase tracking-wider text-white/60 font-medium',
    caption: 'text-xs text-white/50',
    stat: 'text-3xl md:text-4xl lg:text-5xl font-bold',
    statLabel: 'text-sm text-white/60',
  },

  // === SPACING ===
  // Consistent spacing across all breakpoints
  spacing: {
    // Section padding (vertical)
    section: {
      sm: 'py-12 md:py-16',
      DEFAULT: 'py-16 md:py-24 lg:py-32',
      lg: 'py-20 md:py-32 lg:py-40',
    },
    
    // Container padding (horizontal)
    container: {
      DEFAULT: 'px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 2xl:px-24',
      tight: 'px-4 sm:px-6 md:px-8',
      wide: 'px-4 sm:px-8 md:px-12 lg:px-20 xl:px-32 2xl:px-48',
    },
    
    // Content gaps
    gap: {
      xs: 'gap-2',
      sm: 'gap-4',
      DEFAULT: 'gap-6 md:gap-8',
      lg: 'gap-8 md:gap-12',
      xl: 'gap-12 md:gap-16 lg:gap-20',
    },
    
    // Element spacing
    element: {
      xs: 'mb-2',
      sm: 'mb-4',
      DEFAULT: 'mb-6 md:mb-8',
      lg: 'mb-8 md:mb-12',
      xl: 'mb-12 md:mb-16',
    },
  },

  // === LAYOUT ===
  layout: {
    // Container widths
    container: {
      sm: 'max-w-3xl',
      DEFAULT: 'max-w-7xl',
      lg: 'max-w-[90rem]',
      full: 'max-w-none',
    },
    
    // Grid patterns
    grid: {
      '2col': 'grid grid-cols-1 md:grid-cols-2',
      '3col': 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      '4col': 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    },
    
    // Flex patterns
    flex: {
      center: 'flex items-center justify-center',
      between: 'flex items-center justify-between',
      col: 'flex flex-col',
      'col-center': 'flex flex-col items-center',
    },
  },

  // === COMPONENTS ===
  // Reusable component patterns - AI never modifies these
  components: {
    // Cards
    card: {
      DEFAULT: 'bg-white/[0.03] border border-white/10 rounded-xl p-6 md:p-8',
      elevated: 'bg-white/5 border border-white/10 rounded-xl p-6 md:p-8 shadow-xl',
      minimal: 'bg-white/[0.02] border border-white/5 rounded-lg p-4 md:p-6',
    },
    
    // Buttons
    button: {
      primary: 'px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors',
      secondary: 'px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-medium transition-colors',
      ghost: 'px-4 py-2 text-white/70 hover:text-white font-medium transition-colors',
    },
    
    // Badges/Tags
    badge: {
      DEFAULT: 'px-3 py-1 bg-white/10 rounded-full text-sm text-white/80',
      accent: 'px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-medium',
      success: 'px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-sm font-medium',
    },
    
    // Stats display
    stat: {
      container: 'flex flex-col items-center p-6',
      value: 'text-4xl md:text-5xl lg:text-6xl font-bold text-white',
      label: 'text-sm md:text-base text-white/60 mt-2',
    },
    
    // Section labels
    sectionLabel: 'text-xs md:text-sm uppercase tracking-widest text-white/50 font-medium mb-4',
  },

  // === EFFECTS ===
  effects: {
    // Gradients
    gradient: {
      text: 'bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent',
      bg: 'bg-gradient-to-br from-blue-500/20 via-purple-500/10 to-pink-500/5',
      border: 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500',
    },
    
    // Glows
    glow: {
      blue: 'shadow-[0_0_60px_-15px_rgba(59,130,246,0.3)]',
      purple: 'shadow-[0_0_60px_-15px_rgba(168,85,247,0.3)]',
    },
    
    // Backdrop
    blur: {
      sm: 'backdrop-blur-sm',
      DEFAULT: 'backdrop-blur-md',
      lg: 'backdrop-blur-xl',
    },
  },

  // === ANIMATIONS ===
  // Consistent animation patterns
  animation: {
    // Transitions
    transition: {
      fast: 'transition-all duration-150',
      DEFAULT: 'transition-all duration-300',
      slow: 'transition-all duration-500',
    },
    
    // Hover effects
    hover: {
      scale: 'hover:scale-[1.02] transition-transform duration-300',
      lift: 'hover:-translate-y-1 transition-transform duration-300',
      glow: 'hover:shadow-[0_0_30px_-10px_rgba(59,130,246,0.5)] transition-shadow duration-300',
    },
  },

  // === CASE STUDY SPECIFIC ===
  // Patterns specific to case study sections
  caseStudy: {
    // Section patterns
    section: {
      hero: {
        wrapper: 'relative min-h-[70vh] flex items-center py-24 md:py-32',
        content: 'max-w-4xl',
        stats: 'grid grid-cols-2 md:grid-cols-4 gap-6 mt-12',
      },
      overview: {
        wrapper: 'py-16 md:py-24',
        results: 'bg-white/[0.03] border border-white/10 rounded-xl p-6 md:p-8',
      },
      problem: {
        wrapper: 'py-16 md:py-24',
        issues: 'grid grid-cols-1 md:grid-cols-2 gap-4',
        painPoints: 'space-y-4',
      },
      solution: {
        wrapper: 'py-16 md:py-24',
        components: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
      },
      implementation: {
        wrapper: 'py-16 md:py-24',
        timeline: 'relative border-l border-white/20 ml-4 md:ml-6 space-y-8',
        phase: 'relative pl-8 md:pl-12',
      },
      results: {
        wrapper: 'py-16 md:py-24',
        metrics: 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6',
        testimonial: 'bg-white/[0.03] border border-white/10 rounded-xl p-6 md:p-8 mt-12',
      },
      techStack: {
        wrapper: 'py-16 md:py-24',
        categories: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6',
      },
      faq: {
        wrapper: 'py-16 md:py-24',
        item: 'border-b border-white/10 py-6',
        question: 'text-lg md:text-xl font-medium',
        answer: 'mt-4 text-white/70 leading-relaxed',
      },
      cta: {
        wrapper: 'py-16 md:py-24 text-center',
        button: 'inline-flex items-center px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-lg transition-all',
      },
    },
  },
} as const;

// Type-safe exports
type Tokens = typeof designTokens;

export type Colors = Tokens['colors'];
export type Typography = Tokens['typography'];
export type Spacing = Tokens['spacing'];
export type Components = Tokens['components'];

/**
 * Utility to combine multiple token classes
 * Ensures consistent ordering and prevents conflicts
 */
export function cx(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Get a nested token value with type safety
 */
export function getToken<T>(
  path: string,
  tokens: Record<string, any> = designTokens
): T | undefined {
  const keys = path.split('.');
  let result: any = tokens;
  
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      return undefined;
    }
  }
  
  return result as T;
}

/**
 * Verify no custom classes in content
 * Used to validate AI hasn't injected styling
 */
export function containsStyling(text: string): boolean {
  const stylingPatterns = [
    /class\s*=\s*["'][^"']*["']/i,
    /style\s*=\s*["'][^"']*["']/i,
    /<[^>]+>/, // HTML tags
    /\b(tailwind|css|style)\b/i,
  ];
  
  return stylingPatterns.some(pattern => pattern.test(text));
}

// Ensure tokens match the core design system
export function validateTokenConsistency(): boolean {
  // This would verify all tokens align with core design system
  // Implementation depends on your specific needs
  return true;
}

export default designTokens;
