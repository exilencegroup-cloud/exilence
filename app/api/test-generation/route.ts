/**
 * Test API to generate case studies
 */

import { generateAllCaseStudies } from '@/app/lib/case-study-generator';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('Test API: Starting case study generation');
    
    // Generate all case studies
    const result = await generateAllCaseStudies();
    
    return NextResponse.json({
      success: result.success,
      message: `Generated ${result.count} case studies`,
      result: result
    });
    
  } catch (error) {
    console.error('Test API: Error generating case studies:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
