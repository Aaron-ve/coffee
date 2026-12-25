import { db } from '../lib/prisma.js';

// Writes an audit entry. Never throws: auditing must not break the request that triggered it.
export async function logActivity({ adminId, action, entityType, entityId, summary }) {
  try {
    await db.activityLog.create({
      data: { adminId: adminId ?? null, action, entityType, entityId: entityId ?? null, summary: summary ?? null },
    });
  } catch (err) {
    console.warn('Activity log write failed:', err.message);
  }
}
