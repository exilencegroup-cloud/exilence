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
    const caseStudies = await generateAllCaseStudies();
    const count = caseStudies.length;
    
    console.log(`API: Successfully generated ${count} case studies`);
    return NextResponse.json({
      success: true,
      message: `Successfully generated ${count} case studies`,
      count,
      caseStudies
    });
    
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
