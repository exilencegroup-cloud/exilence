/**
 * Test API to generate case studies
 */

import { generateAllCaseStudies } from '@/app/lib/case-study-generator';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('Test API: Starting case study generation');
    
    // Generate all case studies
    const caseStudies = await generateAllCaseStudies();
    const count = caseStudies.length;
    
    return NextResponse.json({
      success: true,
      message: `Generated ${count} case studies`,
      result: caseStudies
    });
    
  } catch (error) {
    console.error('Test API: Error generating case studies:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
