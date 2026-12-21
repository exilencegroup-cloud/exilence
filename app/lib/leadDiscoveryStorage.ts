import type { AgentTask } from './database';
import fs from 'node:fs';
import path from 'node:path';

const LEAD_DISCOVERY_RUN_FILE_PATTERN = /^lead-discovery-run(?:-.+)?\.json$/i;

export interface LeadDiscoveryRow {
  run_date: string;
  run_id: string;
  company_name: string;
  website: string;
  country: string;
  industry: string;
  employee_range?: string;
  contact_name?: string;
  job_title?: string;
  source_url: string;
  public_contact_route: string;
  publicly_listed_business_email: string;
  public_company_social_url: string;
  fit_rationale: string;
  suggested_exilence_offer_angle: string;
  confidence_score: number;
  risk_notes: string;
  recommended_campaign: string;
  status: string;
}

export interface LeadDiscoveryRunSummary {
  totalRows: number;
  highConfidence: number;
  withBusinessEmail: number;
  withContactRoute: number;
  averageConfidence: number;
  byCountry: Record<string, number>;
  byIndustry: Record<string, number>;
  byCampaign: Record<string, number>;
}

export interface LeadDiscoveryRun {
  taskId: string;
  runId: string;
  runDate: string;
  status: string;
  createdAt: string;
  completedAt?: string;
  qualityScore?: number;
  managerDecision?: string;
  summary: LeadDiscoveryRunSummary;
  rows: LeadDiscoveryRow[];
  artifactPath?: string;
}

export function normalizeLeadDiscoveryRows(input: {
  rows: any[];
  runId: string;
  runDate: string;
}): LeadDiscoveryRow[] {
  const seen = new Set<string>();
  const rows: LeadDiscoveryRow[] = [];

  for (const raw of input.rows) {
    if (!raw || typeof raw !== 'object') continue;

    const companyName = text(raw.company_name || raw.companyName);
    const website = normalizeUrl(raw.website);
    const sourceUrl = normalizeUrl(raw.source_url || raw.sourceUrl);
    const contactRoute = normalizeUrl(raw.public_contact_route || raw.publicContactRoute);
    const businessEmail = normalizeEmail(
      raw.publicly_listed_business_email ||
      raw.business_email ||
      raw.email
    );
    const key = [companyName.toLowerCase(), website.toLowerCase(), businessEmail].filter(Boolean).join('|');

    if (!companyName && !website && !businessEmail) continue;
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);

    rows.push({
      run_date: text(raw.run_date || raw.runDate || input.runDate),
      run_id: text(raw.run_id || raw.runId || input.runId),
      company_name: companyName || website || businessEmail,
      website,
      country: text(raw.country),
      industry: text(raw.industry),
      employee_range: text(raw.employee_range || raw.employeeRange || raw.company_size || raw.companySize),
      contact_name: text(raw.contact_name || raw.contactName),
      job_title: text(raw.job_title || raw.jobTitle || raw.position || raw.title),
      source_url: sourceUrl,
      public_contact_route: contactRoute,
      publicly_listed_business_email: businessEmail,
      public_company_social_url: normalizeUrl(raw.public_company_social_url || raw.social_url || raw.linkedin_url),
      fit_rationale: text(raw.fit_rationale || raw.fitRationale),
      suggested_exilence_offer_angle: text(raw.suggested_exilence_offer_angle || raw.offer_angle),
      confidence_score: clampScore(raw.confidence_score ?? raw.confidenceScore),
      risk_notes: text(raw.risk_notes || raw.riskNotes),
      recommended_campaign: text(raw.recommended_campaign || raw.recommendedCampaign),
      status: text(raw.status) || 'discovered',
    });
  }

  return rows;
}

export function summarizeLeadDiscoveryRows(rows: LeadDiscoveryRow[]): LeadDiscoveryRunSummary {
  const totalRows = rows.length;
  const confidenceSum = rows.reduce((sum, row) => sum + row.confidence_score, 0);

  return {
    totalRows,
    highConfidence: rows.filter((row) => row.confidence_score >= 75).length,
    withBusinessEmail: rows.filter((row) => Boolean(row.publicly_listed_business_email)).length,
    withContactRoute: rows.filter((row) => Boolean(row.public_contact_route || row.website)).length,
    averageConfidence: totalRows ? Math.round(confidenceSum / totalRows) : 0,
    byCountry: countBy(rows, (row) => row.country || 'Unknown'),
    byIndustry: countBy(rows, (row) => row.industry || 'Unknown'),
    byCampaign: countBy(rows, (row) => row.recommended_campaign || 'Unassigned'),
  };
}

export function buildLeadDiscoveryQualityFlags(rows: LeadDiscoveryRow[]) {
  const flags: string[] = [];
  const lowConfidence = rows.filter((row) => row.confidence_score < 50).length;
  const missingSource = rows.filter((row) => !row.source_url && !row.website).length;
  const riskNotes = rows.filter((row) => /spam|private|personal|unclear|risky/i.test(row.risk_notes)).length;
  const missingBusinessEmail = rows.filter((row) => !row.publicly_listed_business_email).length;
  const missingIndustry = rows.filter((row) => !/recruit|staffing|talent|executive search/i.test(`${row.industry} ${row.fit_rationale}`)).length;
  const missingCompanySize = rows.filter((row) => !row.employee_range).length;
  const missingDecisionMaker = rows.filter((row) => !row.contact_name && !row.job_title).length;

  if (!rows.length) flags.push('No qualified lead discovery rows were submitted.');
  if (lowConfidence) flags.push(`${lowConfidence} row(s) have confidence below 50.`);
  if (missingSource) flags.push(`${missingSource} row(s) are missing source proof or website.`);
  if (riskNotes) flags.push(`${riskNotes} row(s) include risk notes that need review.`);
  if (missingBusinessEmail) flags.push(`${missingBusinessEmail} row(s) are missing a public business email.`);
  if (missingIndustry) flags.push(`${missingIndustry} row(s) are not clearly identified as recruitment or staffing companies.`);
  if (missingCompanySize) flags.push(`${missingCompanySize} row(s) are missing company-size evidence.`);
  if (missingDecisionMaker) flags.push(`${missingDecisionMaker} row(s) are missing a decision-maker name or role.`);

  return flags;
}

export function mapLeadDiscoveryTasks(tasks: AgentTask[]): LeadDiscoveryRun[] {
  return tasks.map((task) => {
    const rows = normalizeLeadDiscoveryRows({
      rows: Array.isArray(task.output?.rows) ? task.output.rows : [],
      runId: task.entity_id,
      runDate: task.output?.run_date || task.created_at,
    });
    const summary = task.output?.summary || summarizeLeadDiscoveryRows(rows);

    return {
      taskId: task.id,
      runId: task.entity_id,
      runDate: task.output?.run_date || task.created_at,
      status: task.status,
      createdAt: task.created_at,
      completedAt: task.completed_at,
      qualityScore: task.quality_score,
      managerDecision: task.manager_decision,
      summary,
      rows,
    };
  });
}

export function flattenLeadDiscoveryRuns(runs: LeadDiscoveryRun[]) {
  return runs.flatMap((run) =>
    run.rows.map((row) => ({
      ...row,
      task_id: run.taskId,
      run_status: run.status,
      quality_score: run.qualityScore,
      manager_decision: run.managerDecision,
      created_at: run.createdAt,
    }))
  );
}

export function loadLeadDiscoveryArtifactRuns(options: { limit?: number } = {}): LeadDiscoveryRun[] {
  const files = artifactRoots()
    .flatMap((root) => findLeadDiscoveryRunFiles(root))
    .sort((left, right) => right.mtimeMs - left.mtimeMs);

  const seen = new Set<string>();
  const runs: LeadDiscoveryRun[] = [];

  for (const file of files) {
    if (options.limit && runs.length >= options.limit) break;

    const run = readLeadDiscoveryArtifact(file.path, file.mtime);
    if (!run || seen.has(run.runId)) continue;

    seen.add(run.runId);
    runs.push(run);
  }

  return runs;
}

function artifactRoots() {
  const roots = [
    path.join(process.cwd(), 'docs', 'automation-runs', 'exilence-lead-discovery-agent'),
  ];
  const codexHome = process.env.CODEX_HOME ||
    (process.env.USERPROFILE ? path.join(process.env.USERPROFILE, '.codex') : '') ||
    (process.env.HOME ? path.join(process.env.HOME, '.codex') : '');

  if (codexHome) {
    roots.push(path.join(codexHome, 'automations', 'exilence-lead-discovery-agent'));
  }

  return Array.from(new Set(roots)).filter((root) => {
    try {
      return fs.existsSync(root) && fs.statSync(root).isDirectory();
    } catch {
      return false;
    }
  });
}

function findLeadDiscoveryRunFiles(root: string): Array<{ path: string; mtime: Date; mtimeMs: number }> {
  const files: Array<{ path: string; mtime: Date; mtimeMs: number }> = [];

  try {
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      const entryPath = path.join(root, entry.name);

      if (entry.isDirectory()) {
        files.push(...findLeadDiscoveryRunFiles(entryPath));
        continue;
      }

      if (!entry.isFile() || !LEAD_DISCOVERY_RUN_FILE_PATTERN.test(entry.name)) continue;

      const stat = fs.statSync(entryPath);
      files.push({ path: entryPath, mtime: stat.mtime, mtimeMs: stat.mtimeMs });
    }
  } catch {
    return files;
  }

  return files;
}

function readLeadDiscoveryArtifact(filePath: string, mtime: Date): LeadDiscoveryRun | null {
  try {
    const payload = JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
    const adminRecord = objectValue(payload.adminRecord);
    const summaryPayload = objectValue(payload.summary) || objectValue(adminRecord?.summary);
    const runId = text(
      payload.run_id ||
      payload.runId ||
      adminRecord?.run_id ||
      adminRecord?.runId ||
      summaryPayload?.run_id ||
      summaryPayload?.runId ||
      path.basename(filePath, '.json')
    );
    const runDate = text(
      payload.run_date ||
      payload.runDate ||
      adminRecord?.run_date ||
      adminRecord?.runDate ||
      summaryPayload?.run_date ||
      summaryPayload?.runDate ||
      mtime.toISOString()
    );
    const rawRows = Array.isArray(payload.rows)
      ? payload.rows
      : Array.isArray(adminRecord?.rows)
        ? adminRecord.rows
        : [];
    const rows = normalizeLeadDiscoveryRows({
      rows: rawRows,
      runId,
      runDate,
    });

    if (!rows.length) return null;

    const summary = summarizeLeadDiscoveryRows(rows);
    const qualityFlags = buildLeadDiscoveryQualityFlags(rows);

    return {
      taskId: `artifact:${runId}`,
      runId,
      runDate,
      status: qualityFlags.length ? 'needs_review' : 'completed',
      createdAt: mtime.toISOString(),
      completedAt: mtime.toISOString(),
      qualityScore: summary.totalRows ? Math.max(0.2, Math.min(1, summary.averageConfidence / 100)) : 0.2,
      managerDecision: 'artifact_fallback_import_pending',
      summary,
      rows,
      artifactPath: filePath,
    };
  } catch {
    return null;
  }
}

function countBy(rows: LeadDiscoveryRow[], getter: (row: LeadDiscoveryRow) => string) {
  return rows.reduce<Record<string, number>>((acc, row) => {
    const key = getter(row).trim() || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}

function objectValue(value: unknown): Record<string, any> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, any> : null;
}

function normalizeUrl(value: unknown) {
  const url = text(value);
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : url.includes('.') ? `https://${url}` : url;
}

function normalizeEmail(value: unknown) {
  const email = text(value).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '';
}

function clampScore(value: unknown) {
  const score = Number(value);
  if (!Number.isFinite(score)) return 0;
  const normalizedScore = score > 0 && score <= 1 ? score * 100 : score;
  return Math.min(100, Math.max(0, Math.round(normalizedScore)));
}
