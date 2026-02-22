/**
 * Audit API stub for write operations.
 * Replace with real API that persists audit events.
 */

export interface AuditPayload {
  action: string;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  correlationId?: string;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function logAudit(payload: AuditPayload): Promise<void> {
  await delay(50);
  if (typeof window !== 'undefined' && import.meta.env.DEV) {
    console.debug('[Audit]', payload);
  }
}
