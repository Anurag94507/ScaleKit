import 'server-only';
import { dbAll, dbGet, dbRun, type DbParam } from '@/lib/db';
import {
  CLIENT_STATUSES,
  CONSULTATION_STATUSES,
  PROJECT_STATUSES
} from '@/lib/types';

export type ResourceName = 'clients' | 'projects' | 'portfolio' | 'consultations' | 'services';

export type WriteResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok?: false; error: string };

function text(value: unknown, max: number, options: { required?: boolean; min?: number } = {}) {
  if (value === undefined || value === null) {
    return options.required ? ({ error: 'This field is required.' } as const) : ({ value: null } as const);
  }
  if (typeof value !== 'string') return { error: 'Invalid text value.' } as const;
  const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, max);
  if (options.required && cleaned.length < (options.min ?? 1)) {
    return { error: `This field must be at least ${options.min ?? 1} characters.` } as const;
  }
  return { value: cleaned || null } as const;
}

function multiline(value: unknown, max: number) {
  if (value === undefined || value === null) return { value: null as string | null };
  if (typeof value !== 'string') return { error: 'Invalid text value.' as const };
  return { value: value.replace(/\r\n/g, '\n').trim().slice(0, max) || null };
}

function bool(value: unknown, fallback: boolean) {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1 || value === '1') return true;
  if (value === 'false' || value === 0 || value === '0') return false;
  return fallback;
}

function stringList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 30);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  return [];
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type ResourceConfig = {
  table: string;
  alias: string;
  from: string;
  searchColumns: string[];
  filters: Record<string, string>;
  sortColumns: Record<string, string>;
  defaultSort: string;
  defaultOrder: 'asc' | 'desc';
  create: (body: Record<string, unknown>) => Promise<WriteResult>;
  update: (body: Record<string, unknown>, id: number) => Promise<WriteResult>;
  csvColumns: { key: string; label: string }[];
};

async function buildClientData(body: Record<string, unknown>, partial: boolean) {
  const data: Record<string, unknown> = {};
  if (!partial || body.name !== undefined) {
    const name = text(body.name, 120, { required: true, min: 2 });
    if ('error' in name) return name;
    data.name = name.value;
  }
  if (body.organization !== undefined) {
    const org = text(body.organization, 160);
    if ('error' in org) return org;
    data.organization = org.value;
  }
  if (body.email !== undefined) {
    const email = text(body.email, 160);
    if ('error' in email) return email;
    if (email.value && !EMAIL_RE.test(email.value)) return { error: 'Invalid email address.' };
    data.email = email.value ? email.value.toLowerCase() : null;
  }
  if (body.phone !== undefined) {
    const phone = text(body.phone, 30);
    if ('error' in phone) return phone;
    data.phone = phone.value;
  }
  if (!partial || body.status !== undefined) {
    const status = typeof body.status === 'string' ? body.status : 'active';
    if (!(CLIENT_STATUSES as readonly string[]).includes(status)) return { error: 'Invalid client status.' };
    data.status = status;
  }
  if (body.notes !== undefined) {
    const notes = multiline(body.notes, 4000);
    if ('error' in notes) return notes;
    data.notes = notes.value;
  }
  return { ok: true as const, data };
}

async function buildProjectData(body: Record<string, unknown>, partial: boolean) {
  const data: Record<string, unknown> = {};
  if (!partial || body.name !== undefined) {
    const name = text(body.name, 160, { required: true, min: 2 });
    if ('error' in name) return name;
    data.name = name.value;
  }
  if (body.client_id !== undefined || body.clientId !== undefined) {
    const raw = body.client_id ?? body.clientId;
    const id = raw === null || raw === '' ? null : Number(raw);
    if (id !== null && (!Number.isFinite(id) || id <= 0)) return { error: 'Invalid client.' };
    data.client_id = id;
  }
  if (body.services !== undefined) data.services = stringList(body.services);
  if (body.scope !== undefined) {
    const scope = multiline(body.scope, 4000);
    if ('error' in scope) return scope;
    data.scope = scope.value;
  }
  if (!partial || body.status !== undefined) {
    const status = typeof body.status === 'string' ? body.status : 'discovery';
    if (!(PROJECT_STATUSES as readonly string[]).includes(status)) return { error: 'Invalid project status.' };
    data.status = status;
  }
  if (body.timeline !== undefined) {
    const timeline = text(body.timeline, 160);
    if ('error' in timeline) return timeline;
    data.timeline = timeline.value;
  }
  return { ok: true as const, data };
}

async function buildPortfolioData(body: Record<string, unknown>, partial: boolean) {
  const data: Record<string, unknown> = {};
  if (!partial || body.title !== undefined) {
    const title = text(body.title, 160, { required: true, min: 2 });
    if ('error' in title) return title;
    data.title = title.value;
  }
  if (body.slug !== undefined || (!partial && body.title !== undefined)) {
    const rawSlug = typeof body.slug === 'string' && body.slug.trim() ? body.slug : String(body.title || '');
    const slug = slugify(rawSlug);
    if (!/^[a-z0-9-]{2,80}$/.test(slug)) return { error: 'Slug must use lowercase letters, numbers and hyphens.' };
    data.slug = slug;
  }
  if (!partial || body.category !== undefined) {
    const category = text(body.category, 120, { required: true, min: 2 });
    if ('error' in category) return category;
    data.category = category.value;
  }
  if (!partial || body.description !== undefined) {
    const description = multiline(body.description, 4000);
    if ('error' in description) return description;
    if (!description.value) return { error: 'Description is required.' };
    data.description = description.value;
  }
  if (body.image !== undefined) {
    const image = text(body.image, 500);
    if ('error' in image) return image;
    if (image.value && !/^(\/|https?:\/\/)/.test(image.value)) return { error: 'Image must be a local path or https URL.' };
    data.image = image.value;
  }
  if (body.case_study !== undefined || body.caseStudy !== undefined) {
    const caseStudy = multiline(body.case_study ?? body.caseStudy, 20000);
    if ('error' in caseStudy) return caseStudy;
    data.case_study = caseStudy.value;
  }
  if (body.is_concept !== undefined || body.isConcept !== undefined) {
    data.is_concept = bool(body.is_concept ?? body.isConcept, true);
  }
  if (body.published !== undefined) data.published = bool(body.published, false);
  if (body.sort_order !== undefined || body.sortOrder !== undefined) {
    const order = Number(body.sort_order ?? body.sortOrder);
    data.sort_order = Number.isFinite(order) ? Math.max(-10000, Math.min(10000, Math.trunc(order))) : 0;
  }
  return { ok: true as const, data };
}

async function buildServiceData(body: Record<string, unknown>, partial: boolean) {
  const data: Record<string, unknown> = {};
  if (!partial || body.name !== undefined) {
    const name = text(body.name, 160, { required: true, min: 2 });
    if ('error' in name) return name;
    data.name = name.value;
  }
  if (body.slug !== undefined || (!partial && body.name !== undefined)) {
    const rawSlug = typeof body.slug === 'string' && body.slug.trim() ? body.slug : String(body.name || '');
    const slug = slugify(rawSlug);
    if (!/^[a-z0-9-]{2,80}$/.test(slug)) return { error: 'Slug must use lowercase letters, numbers and hyphens.' };
    data.slug = slug;
  }
  if (!partial || body.description !== undefined) {
    const description = multiline(body.description, 4000);
    if ('error' in description) return description;
    if (!description.value) return { error: 'Description is required.' };
    data.description = description.value;
  }
  if (body.deliverables !== undefined) data.deliverables = stringList(body.deliverables);
  if (body.pricing !== undefined) {
    const pricing = text(body.pricing, 200);
    if ('error' in pricing) return pricing;
    data.pricing = pricing.value;
  }
  if (body.active !== undefined) data.active = bool(body.active, true);
  if (body.sort_order !== undefined || body.sortOrder !== undefined) {
    const order = Number(body.sort_order ?? body.sortOrder);
    data.sort_order = Number.isFinite(order) ? Math.max(-10000, Math.min(10000, Math.trunc(order))) : 0;
  }
  return { ok: true as const, data };
}

async function buildConsultationUpdate(body: Record<string, unknown>) {
  const status = typeof body.status === 'string' ? body.status : '';
  if (!(CONSULTATION_STATUSES as readonly string[]).includes(status)) return { error: 'Invalid consultation status.' };
  return { ok: true as const, data: { status } };
}

const CONFIG: Record<ResourceName, ResourceConfig> = {
  clients: {
    table: 'clients',
    alias: 'c',
    from: 'FROM clients c',
    searchColumns: ['c.name', 'c.organization', 'c.email', 'c.phone'],
    filters: { status: 'c.status' },
    sortColumns: { created_at: 'c.created_at', updated_at: 'c.updated_at', name: 'c.name', status: 'c.status' },
    defaultSort: 'created_at',
    defaultOrder: 'desc',
    create: async (body) => (await buildClientData(body, false)) as WriteResult,
    update: async (body) => (await buildClientData(body, true)) as WriteResult,
    csvColumns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'organization', label: 'Organization' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'status', label: 'Status' },
      { key: 'notes', label: 'Notes' },
      { key: 'created_at', label: 'Created' }
    ]
  },
  projects: {
    table: 'projects',
    alias: 'p',
    from: 'FROM projects p LEFT JOIN clients c ON c.id = p.client_id',
    searchColumns: ['p.name', 'p.scope', 'p.status', 'c.name'],
    filters: { status: 'p.status', client_id: 'p.client_id', clientId: 'p.client_id' },
    sortColumns: { created_at: 'p.created_at', updated_at: 'p.updated_at', name: 'p.name', status: 'p.status' },
    defaultSort: 'created_at',
    defaultOrder: 'desc',
    create: async (body) => (await buildProjectData(body, false)) as WriteResult,
    update: async (body) => (await buildProjectData(body, true)) as WriteResult,
    csvColumns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Project' },
      { key: 'client_name', label: 'Client' },
      { key: 'services', label: 'Services' },
      { key: 'scope', label: 'Scope' },
      { key: 'status', label: 'Status' },
      { key: 'timeline', label: 'Timeline' },
      { key: 'created_at', label: 'Created' }
    ]
  },
  portfolio: {
    table: 'portfolio_projects',
    alias: 'pp',
    from: 'FROM portfolio_projects pp',
    searchColumns: ['pp.title', 'pp.category', 'pp.description', 'pp.slug'],
    filters: { published: 'pp.published', category: 'pp.category' },
    sortColumns: { sort_order: 'pp.sort_order', created_at: 'pp.created_at', title: 'pp.title', category: 'pp.category' },
    defaultSort: 'sort_order',
    defaultOrder: 'asc',
    create: async (body) => (await buildPortfolioData(body, false)) as WriteResult,
    update: async (body) => (await buildPortfolioData(body, true)) as WriteResult,
    csvColumns: [
      { key: 'id', label: 'ID' },
      { key: 'slug', label: 'Slug' },
      { key: 'title', label: 'Title' },
      { key: 'category', label: 'Category' },
      { key: 'description', label: 'Description' },
      { key: 'is_concept', label: 'Concept' },
      { key: 'published', label: 'Published' },
      { key: 'sort_order', label: 'Order' }
    ]
  },
  consultations: {
    table: 'consultations',
    alias: 'co',
    from: 'FROM consultations co',
    searchColumns: ['co.name', 'co.email', 'co.phone', 'co.message', 'co.preferred_date'],
    filters: { status: 'co.status' },
    sortColumns: { created_at: 'co.created_at', updated_at: 'co.updated_at', status: 'co.status', preferred_date: 'co.preferred_date' },
    defaultSort: 'created_at',
    defaultOrder: 'desc',
    create: async () => ({ ok: false as const, error: 'Create consultations through the public endpoint.' }),
    update: async (body) => (await buildConsultationUpdate(body)) as WriteResult,
    csvColumns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'preferred_date', label: 'Preferred date' },
      { key: 'preferred_time', label: 'Preferred time' },
      { key: 'message', label: 'Message' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Created' }
    ]
  },
  services: {
    table: 'services',
    alias: 's',
    from: 'FROM services s',
    searchColumns: ['s.name', 's.description', 's.slug'],
    filters: { active: 's.active' },
    sortColumns: { sort_order: 's.sort_order', created_at: 's.created_at', name: 's.name' },
    defaultSort: 'sort_order',
    defaultOrder: 'asc',
    create: async (body) => (await buildServiceData(body, false)) as WriteResult,
    update: async (body) => (await buildServiceData(body, true)) as WriteResult,
    csvColumns: [
      { key: 'id', label: 'ID' },
      { key: 'slug', label: 'Slug' },
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      { key: 'deliverables', label: 'Deliverables' },
      { key: 'pricing', label: 'Pricing' },
      { key: 'active', label: 'Active' },
      { key: 'sort_order', label: 'Order' }
    ]
  }
};

export function isResourceName(value: string): value is ResourceName {
  return value in CONFIG;
}

export function resourceCsvColumns(name: ResourceName) {
  return CONFIG[name].csvColumns;
}

export async function listResource(
  name: ResourceName,
  params: {
    search?: string;
    sort?: string;
    order?: string;
    page?: number;
    pageSize?: number;
    limit?: number;
    filters?: Record<string, string | undefined>;
  }
) {
  const config = CONFIG[name];
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
  const limit = Math.min(5000, Math.max(1, Number(params.limit) || pageSize));
  const offset = (page - 1) * pageSize;
  const conditions: string[] = [];
  const values: DbParam[] = [];

  const search = (params.search || '').trim().slice(0, 100).toLowerCase();
  if (search) {
    conditions.push(`(${config.searchColumns.map((column) => `lower(COALESCE(CAST(${column} AS TEXT),'')) LIKE ?`).join(' OR ')})`);
    for (let i = 0; i < config.searchColumns.length; i += 1) values.push(`%${search}%`);
  }

  for (const [key, column] of Object.entries(config.filters)) {
    const raw = params.filters?.[key];
    if (raw === undefined || raw === '') continue;
    if (key === 'active' || key === 'published') {
      conditions.push(`${column} = ?`);
      values.push(raw === 'true' || raw === '1');
    } else if (key === 'client_id' || key === 'clientId') {
      const id = Number(raw);
      if (Number.isFinite(id)) {
        conditions.push(`${column} = ?`);
        values.push(id);
      }
    } else if (/^[a-z_]+$/i.test(raw)) {
      conditions.push(`${column} = ?`);
      values.push(raw);
    }
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const sortKey = params.sort && config.sortColumns[params.sort] ? params.sort : config.defaultSort;
  const sortColumn = config.sortColumns[sortKey];
  const order = String(params.order || config.defaultOrder).toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  const selectList = name === 'projects' ? 'p.*, c.name AS client_name' : `${config.alias}.*`;

  const totalRow = await dbGet<{ count: number }>(
    `SELECT COUNT(*) AS count ${config.from} ${where}`,
    values
  );
  const rows = await dbAll<Record<string, unknown>>(
    `SELECT ${selectList} ${config.from} ${where} ORDER BY ${sortColumn} ${order}, ${config.alias}.id DESC LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  );
  return { rows, total: Number(totalRow?.count ?? 0), page, pageSize };
}

export async function getResource(name: ResourceName, id: number) {
  const config = CONFIG[name];
  const selectList = name === 'projects' ? 'p.*, c.name AS client_name' : `${config.alias}.*`;
  return (
    (await dbGet<Record<string, unknown>>(
      `SELECT ${selectList} ${config.from} WHERE ${config.alias}.id = ? LIMIT 1`,
      [id]
    )) || null
  );
}

function friendlyDbError(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  if (/unique|duplicate/i.test(message)) return 'A record with the same unique value already exists.';
  if (/foreign key/i.test(message)) return 'A linked record was not found.';
  if (/check constraint/i.test(message)) return 'A value failed a database validation rule.';
  return 'The database rejected the change.';
}

export async function createResource(name: ResourceName, body: Record<string, unknown>): Promise<WriteResult> {
  const config = CONFIG[name];
  let built: WriteResult;
  try {
    built = await config.create(body);
  } catch (error) {
    return { ok: false, error: friendlyDbError(error) };
  }
  if (!built.ok) return built;
  const data = { ...built.data };
  if (name === 'portfolio' && data.published === undefined) data.published = false;
  if (name === 'portfolio' && data.is_concept === undefined) data.is_concept = true;
  if (name === 'clients' && data.status === undefined) data.status = 'active';
  if (name === 'portfolio' && data.sort_order === undefined) data.sort_order = 0;
  if (name === 'services') {
    if (data.active === undefined) data.active = true;
    if (data.deliverables === undefined) data.deliverables = [];
    if (data.sort_order === undefined) data.sort_order = 0;
  }
  if (name === 'projects' && data.status === undefined) data.status = 'discovery';
  if (name === 'projects' && data.services === undefined) data.services = [];
  const now = new Date().toISOString();
  data.created_at = now;
  data.updated_at = now;
  const keys = Object.keys(data);
  try {
    const inserted = await dbGet<{ id: number }>(
      `INSERT INTO ${config.table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')}) RETURNING id`,
      Object.values(data) as DbParam[]
    );
    const row = await getResource(name, Number(inserted?.id));
    return { ok: true, data: row || { id: inserted?.id } };
  } catch (error) {
    return { ok: false, error: friendlyDbError(error) };
  }
}

export async function updateResource(name: ResourceName, id: number, body: Record<string, unknown>): Promise<WriteResult> {
  const config = CONFIG[name];
  let built: WriteResult;
  try {
    built = await config.update(body, id);
  } catch (error) {
    return { ok: false, error: friendlyDbError(error) };
  }
  if (!built.ok) return built;
  const data = { ...built.data };
  if (Object.keys(data).length === 0) return { ok: false, error: 'No updates provided.' };
  data.updated_at = new Date().toISOString();
  const keys = Object.keys(data);
  try {
    const res = await dbRun(
      `UPDATE ${config.table} SET ${keys.map((key) => `${key} = ?`).join(', ')} WHERE id = ?`,
      [...(Object.values(data) as DbParam[]), id]
    );
    if (res.rowCount === 0) return { ok: false, error: 'Record not found.' };
    const row = await getResource(name, id);
    return { ok: true, data: row || { id } };
  } catch (error) {
    return { ok: false, error: friendlyDbError(error) };
  }
}

export async function deleteResource(name: ResourceName, id: number) {
  try {
    const res = await dbRun(`DELETE FROM ${CONFIG[name].table} WHERE id = ?`, [id]);
    return res.rowCount > 0;
  } catch {
    return false;
  }
}

export async function createConsultation(input: {
  name: string;
  email: string;
  phone: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  message: string | null;
}) {
  const now = new Date().toISOString();
  const inserted = await dbGet<{ id: number }>(
    `INSERT INTO consultations (name, email, phone, preferred_date, preferred_time, message, contact_details, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?) RETURNING id`,
    [
      input.name,
      input.email,
      input.phone,
      input.preferred_date,
      input.preferred_time,
      input.message,
      { name: input.name, email: input.email, phone: input.phone, message: input.message },
      now,
      now
    ]
  );
  return Number(inserted?.id);
}
