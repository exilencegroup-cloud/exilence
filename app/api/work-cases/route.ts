/**
 * Get all case studies for work page (static + AI-generated)
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Return empty array since case studies system was removed
    return NextResponse.json({
      success: true,
      data: []
    });
  } catch (error) {
    console.error('Work cases error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
