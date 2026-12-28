import 'server-only';
import { dbAll, dbGet, dbRun, type Queryable } from '@/lib/db';
import {
  emailConfig,
  enquiryCustomerEmail,
  enquiryOwnerEmail,
  qualifiedLeadOwnerEmail,
  consultationLeadOwnerEmail,
  consultationCustomerEmail,
  sendEmail,
  type EmailResult
} from '@/lib/email';

export type NotificationRow = {
  id: number;
  type: string;
  title: string;
  body: string;
  link: string | null;
  audience: string;
  related_inquiry_id: number | null;
  related_lead_id: number | null;
  read_at: string | null;
  created_at: string | Date;
};

export type DeliveryRow = {
  id: number;
  notification_id: number;
  channel: string;
  recipient: string;
  provider: string | null;
  provider_message_id: string | null;
  status: 'pending' | 'sent' | 'failed' | 'skipped';
  error: string | null;
  attempts: number;
  last_attempt_at: string | null;
  created_at: string | Date;
};

export async function createNotification(
  q: Queryable,
  input: {
    type: string;
    title: string;
    body: string;
    link?: string | null;
    audience?: 'admin' | 'customer';
    relatedInquiryId?: number | string | null;
    relatedLeadId?: number | string | null;
  }
): Promise<number> {
  const row = await q.get<{ id: number }>(
    `INSERT INTO notifications (type, title, body, link, audience, related_inquiry_id, related_lead_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    [
      input.type,
      input.title.slice(0, 200),
      input.body.slice(0, 2000),
      input.link || null,
      input.audience || 'admin',
      input.relatedInquiryId ?? null,
      input.relatedLeadId ?? null,
      new Date().toISOString()
    ]
  );
  return Number(row?.id);
}

export async function createDelivery(
  q: Queryable,
  input: { notificationId: number; channel: 'email' | 'in_app' | 'whatsapp'; recipient: string }
): Promise<number> {
  const row = await q.get<{ id: number }>(
    `INSERT INTO notification_deliveries (notification_id, channel, recipient, status, created_at)
     VALUES (?, ?, ?, 'pending', ?) RETURNING id`,
    [input.notificationId, input.channel, input.recipient.slice(0, 320), new Date().toISOString()]
  );
  return Number(row?.id);
}

export async function createInquiryNotifications(
  q: Queryable,
  inquiry: { id: number | string; reference: string; name: string; email: string; service: string; budget: string }
) {
  const config = emailConfig();
  const owner = config.ownerEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';
  const ownerNotification = await createNotification(q, {
    type: 'new_enquiry',
    title: `New project brief ${inquiry.reference}`,
    body: `${inquiry.name} sent a brief for ${inquiry.service}. Budget: ${inquiry.budget}.`,
    link: `/admin/enquiries?search=${encodeURIComponent(inquiry.reference)}`,
    audience: 'admin',
    relatedInquiryId: inquiry.id
  });
  const notificationIds = [ownerNotification];
  await createDelivery(q, { notificationId: ownerNotification, channel: 'email', recipient: owner });

  const customerNotification = await createNotification(q, {
    type: 'customer_acknowledgement',
    title: `Acknowledgement for ${inquiry.reference}`,
    body: `Customer acknowledgement to ${inquiry.email} for brief ${inquiry.reference}.`,
    link: null,
    audience: 'customer',
    relatedInquiryId: inquiry.id
  });
  notificationIds.push(customerNotification);
  await createDelivery(q, { notificationId: customerNotification, channel: 'email', recipient: inquiry.email });

  return notificationIds;
}

export async function createQualifiedLeadNotification(
  q: Queryable,
  lead: { id: number | string; name?: string | null; email?: string | null; phone?: string | null; service?: string | null; message?: string | null }
) {
  const config = emailConfig();
  const owner = config.ownerEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';
  const notificationId = await createNotification(q, {
    type: 'chatbot_qualified_lead',
    title: `Qualified chatbot lead: ${lead.name || lead.email || lead.phone || 'Visitor'}`,
    body: `A chatbot visitor gave consent to be contacted. Interest: ${lead.service || 'Not specified'}.`,
    link: `/admin/leads?lead=${lead.id}`,
    audience: 'admin',
    relatedLeadId: lead.id
  });
  await createDelivery(q, { notificationId, channel: 'email', recipient: owner });
  return notificationId;
}

export async function createConsultationNotifications(
  q: Queryable,
  lead: {
    id: number | string;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    service?: string | null;
    message?: string | null;
    reference: string;
    industry?: string | null;
    demo?: string | null;
    sourcePage?: string | null;
  }
) {
  const config = emailConfig();
  const owner = config.ownerEmail || process.env.NEXT_PUBLIC_CONTACT_EMAIL || '';
  const notificationId = await createNotification(q, {
    type: 'consultation_request',
    title: `Callback request ${lead.reference} — ${lead.name || lead.phone || 'Visitor'}`,
    body: `Service: ${lead.service || 'General enquiry'}. The lead is stored in the database.`,
    link: `/admin/leads?lead=${lead.id}`,
    audience: 'admin',
    relatedLeadId: lead.id
  });
  await createDelivery(q, { notificationId, channel: 'email', recipient: owner });
  const ids = [notificationId];

  if (lead.email) {
    const customerId = await createNotification(q, {
      type: 'consultation_customer',
      title: `Callback confirmation ${lead.reference}`,
      body: `Confirmation to ${lead.email}.`,
      link: null,
      audience: 'customer',
      relatedLeadId: lead.id
    });
    await createDelivery(q, { notificationId: customerId, channel: 'email', recipient: lead.email });
    ids.push(customerId);
  }
  return ids;
}

async function buildEmailForNotification(notification: NotificationRow) {
  if (notification.type === 'new_enquiry' && notification.related_inquiry_id) {
    const inquiry = await dbGet<{
      reference: string; name: string; email: string; phone: string | null; company: string | null;
      service: string; budget: string; timeline: string; message: string; created_at: string;
    }>('SELECT reference, name, email, phone, company, service, budget, timeline, message, created_at FROM inquiries WHERE id = ?', [
      notification.related_inquiry_id
    ]);
    if (!inquiry) return null;
    const payload = enquiryOwnerEmail(inquiry);
    return payload;
  }
  if (notification.type === 'customer_acknowledgement' && notification.related_inquiry_id) {
    const inquiry = await dbGet<{ reference: string; name: string; email: string }>(
      'SELECT reference, name, email FROM inquiries WHERE id = ?',
      [notification.related_inquiry_id]
    );
    if (!inquiry) return null;
    const payload = enquiryCustomerEmail(inquiry);
    return payload;
  }
  if (notification.type === 'consultation_request' && notification.related_lead_id) {
    const lead = await dbGet<{
      name: string | null; email: string | null; phone: string | null; service: string | null;
      industry: string | null; demo_slug: string | null; source_page: string | null;
    }>('SELECT name, email, phone, service, industry, demo_slug, source_page FROM leads WHERE id = ?', [
      notification.related_lead_id
    ]);
    if (!lead || !lead.name || !lead.phone) return null;
    return consultationLeadOwnerEmail({
      reference: `SK-${notification.related_lead_id}`,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      service: lead.service || 'General enquiry',
      industry: lead.industry,
      demo: lead.demo_slug,
      sourcePage: lead.source_page
    });
  }
  if (notification.type === 'consultation_customer' && notification.related_lead_id) {
    const lead = await dbGet<{ name: string | null; email: string | null; service: string | null }>(
      'SELECT name, email, service FROM leads WHERE id = ?',
      [notification.related_lead_id]
    );
    if (!lead || !lead.name || !lead.email) return null;
    const payload = consultationCustomerEmail({
      reference: `SK-${notification.related_lead_id}`,
      name: lead.name,
      service: lead.service || 'General enquiry'
    });
    return { ...payload, to: lead.email };
  }
  if (notification.type === 'chatbot_qualified_lead' && notification.related_lead_id) {
    const lead = await dbGet<{
      id: number; name: string | null; email: string | null; phone: string | null;
      service: string | null; message: string | null; chat_session_id: string | null;
    }>('SELECT id, name, email, phone, service, message, chat_session_id FROM leads WHERE id = ?', [
      notification.related_lead_id
    ]);
    if (!lead) return null;
    const payload = qualifiedLeadOwnerEmail({
      ...lead,
      sessionId: lead.chat_session_id
    });
    return payload;
  }
  return null;
}

/** Attempt delivery for one delivery row and record the real outcome. */
export async function processDelivery(deliveryId: number): Promise<DeliveryRow | undefined> {
  const delivery = await dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
  if (!delivery) return undefined;
  const now = new Date().toISOString();
  const attempts = Number(delivery.attempts || 0) + 1;

  if (delivery.channel !== 'email') {
    await dbRun(
      `UPDATE notification_deliveries SET status = 'skipped', error = ?, attempts = ?, last_attempt_at = ? WHERE id = ?`,
      ['Only email delivery is configured.', attempts, now, deliveryId]
    );
    return dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
  }

  const notification = await dbGet<NotificationRow>('SELECT * FROM notifications WHERE id = ?', [
    delivery.notification_id
  ]);
  if (!notification) {
    await dbRun(
      `UPDATE notification_deliveries SET status = 'failed', error = ?, attempts = ?, last_attempt_at = ? WHERE id = ?`,
      ['Notification record no longer exists.', attempts, now, deliveryId]
    );
    return dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
  }

  const payload = await buildEmailForNotification(notification);
  if (!payload) {
    await dbRun(
      `UPDATE notification_deliveries SET status = 'failed', error = ?, attempts = ?, last_attempt_at = ? WHERE id = ?`,
      ['Notification content or recipient is missing.', attempts, now, deliveryId]
    );
    return dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
  }

  const config = emailConfig();
  let result: EmailResult;
  if (!config.configured) {
    result = {
      ok: false,
      skipped: true,
      error:
        'Email provider is not configured. Set an email provider token, EMAIL_FROM and OWNER_EMAIL in the server environment.'
    };
  } else {
    result = await sendEmail(payload);
  }

  const status: DeliveryRow['status'] = result.ok ? 'sent' : result.skipped ? 'skipped' : 'failed';
  await dbRun(
    `UPDATE notification_deliveries
     SET status = ?, provider = ?, provider_message_id = ?, error = ?, attempts = ?, last_attempt_at = ?
     WHERE id = ?`,
    [
      status,
      config.configured ? config.provider : null,
      result.messageId || null,
      result.ok ? null : (result.error || 'Email delivery failed.').slice(0, 500),
      attempts,
      now,
      deliveryId
    ]
  );
  return dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
}

export async function processNotifications(notificationIds: number[]) {
  if (!notificationIds.length) return;
  for (const notificationId of notificationIds) {
    const deliveries = await dbAll<DeliveryRow>(
      "SELECT * FROM notification_deliveries WHERE notification_id = ? AND status = 'pending'",
      [notificationId]
    );
    for (const delivery of deliveries) {
      try {
        await processDelivery(delivery.id);
      } catch (error) {
        console.error('[notifications] delivery failed', error instanceof Error ? error.message : 'unknown');
      }
    }
  }
}

export async function retryDelivery(deliveryId: number) {
  const delivery = await dbGet<DeliveryRow>('SELECT * FROM notification_deliveries WHERE id = ?', [deliveryId]);
  if (!delivery) return null;
  await dbRun("UPDATE notification_deliveries SET status = 'pending', error = NULL WHERE id = ?", [deliveryId]);
  return processDelivery(deliveryId);
}

export async function listNotifications(params: {
  unreadOnly?: boolean;
  page?: number;
  pageSize?: number;
  limit?: number;
}) {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const limit = Math.min(500, Math.max(1, Number(params.limit) || pageSize));
  const offset = (page - 1) * pageSize;
  const where = params.unreadOnly ? 'WHERE read_at IS NULL' : '';

  const totalRow = await dbGet<{ count: number }>(`SELECT COUNT(*) AS count FROM notifications ${where}`);
  const unreadRow = await dbGet<{ count: number }>(
    'SELECT COUNT(*) AS count FROM notifications WHERE read_at IS NULL'
  );
  const rows = await dbAll<NotificationRow>(
    `SELECT * FROM notifications ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [limit, offset]
  );
  const ids = rows.map((row) => row.id);
  let deliveries: DeliveryRow[] = [];
  if (ids.length) {
    deliveries = await dbAll<DeliveryRow>(
      `SELECT * FROM notification_deliveries WHERE notification_id IN (${ids.map(() => '?').join(',')})
       ORDER BY id ASC`,
      ids
    );
  }
  return {
    notifications: rows.map((row) => ({
      ...row,
      deliveries: deliveries.filter((delivery) => delivery.notification_id === row.id)
    })),
    total: Number(totalRow?.count ?? 0),
    unread: Number(unreadRow?.count ?? 0),
    page,
    pageSize
  };
}

export async function markNotificationRead(id: number | 'all') {
  const now = new Date().toISOString();
  if (id === 'all') {
    await dbRun('UPDATE notifications SET read_at = ? WHERE read_at IS NULL', [now]);
    return;
  }
  await dbRun('UPDATE notifications SET read_at = ? WHERE id = ? AND read_at IS NULL', [now, id]);
}

export async function deleteReadNotifications() {
  await dbRun('DELETE FROM notifications WHERE read_at IS NOT NULL');
}
