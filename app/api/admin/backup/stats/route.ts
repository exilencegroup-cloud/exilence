import { NextRequest, NextResponse } from 'next/server';
import { getBackupStats } from '../../../../lib/backupService';
import { requireAdmin, addSecurityHeaders } from '../../../../lib/security';

export async function GET(request: NextRequest) {
  try {
    // Require admin access
    const { user, error: authError } = await requireAdmin(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // Get backup statistics
    const stats = await getBackupStats();

    return addSecurityHeaders(
      NextResponse.json({
        success: true,
        stats,
      })
    );
  } catch (error) {
    console.error('Get backup stats error:', error);
    return addSecurityHeaders(
      NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      )
    );
  }
}
