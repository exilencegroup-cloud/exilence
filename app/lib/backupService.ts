import { db } from './database';

export interface BackupResult {
  success: boolean;
  timestamp: string;
  tables: string[];
  recordCount: number;
  data?: any;
  error?: string;
}

// Export database tables to JSON
export async function exportDatabaseBackup(): Promise<BackupResult> {
  try {
    const timestamp = new Date().toISOString();
    const backupData: any = {
      timestamp,
      version: '1.0',
      tables: {},
    };

    // List of tables to backup
    const tables = [
      'leads',
      'meetings',
      'quotes',
      'email_sequences',
      'email_logs',
      'activity_logs',
      'profiles',
    ];

    let totalRecords = 0;

    for (const table of tables) {
      try {
        // Get all records from table
        const records = await (db as any)[table]?.getAll?.();
        
        if (records) {
          backupData.tables[table] = records;
          totalRecords += Array.isArray(records) ? records.length : 0;
        }
      } catch (error) {
        console.error(`Failed to backup table ${table}:`, error);
        backupData.tables[table] = { error: 'Failed to export' };
      }
    }

    backupData.recordCount = totalRecords;

    return {
      success: true,
      timestamp,
      tables,
      recordCount: totalRecords,
      data: backupData,
    };
  } catch (error) {
    console.error('Database backup error:', error);
    return {
      success: false,
      timestamp: new Date().toISOString(),
      tables: [],
      recordCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Restore database from backup
export async function restoreDatabaseBackup(backupData: any): Promise<BackupResult> {
  try {
    const timestamp = new Date().toISOString();
    
    if (!backupData.tables) {
      throw new Error('Invalid backup data: missing tables');
    }

    const tables = Object.keys(backupData.tables);
    let totalRecords = 0;

    for (const table of tables) {
      try {
        const records = backupData.tables[table];
        
        if (Array.isArray(records)) {
          // Clear existing records
          await (db as any)[table]?.clear?.();
          
          // Insert backup records
          for (const record of records) {
            await (db as any)[table]?.create?.(record);
          }
          
          totalRecords += records.length;
        }
      } catch (error) {
        console.error(`Failed to restore table ${table}:`, error);
      }
    }

    return {
      success: true,
      timestamp,
      tables,
      recordCount: totalRecords,
    };
  } catch (error) {
    console.error('Database restore error:', error);
    return {
      success: false,
      timestamp: new Date().toISOString(),
      tables: [],
      recordCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Get backup statistics
export async function getBackupStats(): Promise<{
  tables: { name: string; count: number }[];
  totalRecords: number;
  lastBackup?: string;
}> {
  try {
    const tables = [
      'leads',
      'meetings',
      'quotes',
      'email_sequences',
      'email_logs',
      'activity_logs',
      'profiles',
    ];

    const tableStats: { name: string; count: number }[] = [];
    let totalRecords = 0;

    for (const table of tables) {
      try {
        const records = await (db as any)[table]?.getAll?.();
        const count = Array.isArray(records) ? records.length : 0;
        tableStats.push({ name: table, count });
        totalRecords += count;
      } catch (error) {
        tableStats.push({ name: table, count: 0 });
      }
    }

    return {
      tables: tableStats,
      totalRecords,
    };
  } catch (error) {
    console.error('Get backup stats error:', error);
    return {
      tables: [],
      totalRecords: 0,
    };
  }
}
