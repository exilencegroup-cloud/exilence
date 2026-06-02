export const DEFAULT_SALES_AUTOMATION_MODE = 'core_outbound';
export const CORE_OUTBOUND_MODE = 'core_outbound';
export const FULL_AUTOMATION_MODE = 'full';

export type SkippedAutomationResult = {
  success: true;
  skipped: true;
  name: string;
  mode: string;
  reason: string;
  status: number;
  timestamp: string;
};

export function getSalesAutomationMode() {
  return (process.env.SALES_AUTOMATION_MODE || DEFAULT_SALES_AUTOMATION_MODE).trim().toLowerCase();
}

export function isCoreOutboundOnlyMode() {
  return getSalesAutomationMode() !== FULL_AUTOMATION_MODE;
}

export function skippedAutomation(name: string, reason = 'core_outbound_mode'): SkippedAutomationResult {
  return {
    success: true,
    skipped: true,
    name,
    mode: getSalesAutomationMode(),
    reason,
    status: 200,
    timestamp: new Date().toISOString(),
  };
}
