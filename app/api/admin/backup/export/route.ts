import { NextRequest, NextResponse } from 'next/server';
import { exportDatabaseBackup } from '../../../../lib/backupService';
import { requireAdmin, addSecurityHeaders } from '../../../../lib/security';

export async function POST(request: NextRequest) {
  try {
    // Require admin access
    const { user, error: authError } = await requireAdmin(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // Export database backup
    const backup = await exportDatabaseBackup();

    if (!backup.success) {
      return addSecurityHeaders(
        NextResponse.json({ error: backup.error }, { status: 500 })
      );
    }

    // Return backup data
    return addSecurityHeaders(
      NextResponse.json({
        success: true,
        backup: backup.data,
        stats: {
          timestamp: backup.timestamp,
          tables: backup.tables,
          recordCount: backup.recordCount,
        },
      })
    );
  } catch (error) {
    console.error('Export backup error:', error);
    return addSecurityHeaders(
      NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      )
    );
  }
}
