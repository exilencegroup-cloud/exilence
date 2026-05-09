/**
 * API Endpoint to Generate Case Studies
 * Creates new case studies using the error-free system
 */

import { generateAllCaseStudies } from '@/app/lib/case-study-generator';
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    console.log('API: Starting case study generation');
    
    // Generate all case studies
    const result = await generateAllCaseStudies();
    
    if (result.success) {
      console.log(`API: Successfully generated ${result.count} case studies`);
      return NextResponse.json({
        success: true,
        message: `Successfully generated ${result.count} case studies`,
        count: result.count
      });
    } else {
      console.log(`API: Generated ${result.count} case studies with errors`);
      return NextResponse.json({
        success: false,
        message: `Generated ${result.count} case studies with errors`,
        count: result.count,
        error: result.error
      }, { status: 500 });
    }
    
  } catch (error) {
    console.error('API: Error generating case studies:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to generate case studies',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to generate case studies',
    endpoint: '/api/generate-case-studies',
    method: 'POST'
  });
}
