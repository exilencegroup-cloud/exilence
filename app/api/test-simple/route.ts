/**
 * Simple test API for case study generation
 * Tests generation without complex dependencies
 */

import { generateAllCaseStudies } from '@/app/lib/case-study-generator';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('🧪 Simple Test: Starting case study generation');
    
    // Generate all case studies
    const result = await generateAllCaseStudies();
    
    console.log(`✅ Simple Test: Generated ${result.count} case studies`);
    
    return NextResponse.json({
      success: result.success,
      count: result.count,
      message: `Generated ${result.count} case studies`,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Simple Test: Error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
