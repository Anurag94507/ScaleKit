export const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'converted',
  'closed'
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  proposal_sent: 'Proposal Sent',
  converted: 'Converted',
  closed: 'Closed'
};

const LEGACY_STATUS_MAP: Record<string, LeadStatus> = {
  new: 'new',
  contacted: 'contacted',
  qualified: 'qualified',
  proposal: 'proposal_sent',
  proposal_sent: 'proposal_sent',
  won: 'converted',
  converted: 'converted',
  lost: 'closed',
  closed: 'closed'
};

export function isValidLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value);
}

/** Convert old status names to the current pipeline names. Returns null if unknown. */
export function mapLegacyStatus(value: unknown): LeadStatus | null {
  if (typeof value !== 'string') return null;
  return LEGACY_STATUS_MAP[value.trim().toLowerCase()] ?? null;
}

export const INQUIRY_DELETE_CONFIRMATION = 'DELETE';

export const PROJECT_STATUSES = ['discovery', 'in_progress', 'review', 'launched', 'on_hold', 'closed'] as const;
export const CLIENT_STATUSES = ['active', 'inactive', 'archived'] as const;
export const CONSULTATION_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
export const CHAT_SESSION_STATUSES = ['open', 'handoff', 'qualified', 'closed'] as const;

export type AdminRole = 'owner' | 'admin' | 'staff';
export const ADMIN_ROLES: AdminRole[] = ['owner', 'admin', 'staff'];
