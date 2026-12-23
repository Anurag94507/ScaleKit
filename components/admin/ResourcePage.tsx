'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ErrorBanner,
  Loading,
  Modal,
  PageHeader,
  Pagination,
  buildQuery,
  formatDate,
  useAdmin,
  useDebouncedValue
} from './ui';

export type Row = Record<string, unknown>;

export type FieldOption = { value: string; label: string };

export type FieldDef = {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'tags' | 'date';
  options?: FieldOption[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  wide?: boolean;
  createOnly?: boolean;
  editOnly?: boolean;
};

export type ColumnDef = {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  sortKey?: string;
  width?: string;
};

export type FilterDef = {
  name: string;
  label: string;
  options: FieldOption[];
};

type Props = {
  resource: string;
  title: string;
  subtitle?: string;
  columns: ColumnDef[];
  fields: FieldDef[];
  filters?: FilterDef[];
  searchPlaceholder?: string;
  createLabel?: string;
  canCreate?: boolean;
  emptyText?: string;
  initialSort?: string;
  initialOrder?: 'asc' | 'desc';
};

type FormValues = Record<string, string | boolean>;

function initialValue(field: FieldDef, row?: Row | null): string | boolean {
  if (!row) return field.type === 'checkbox' ? false : '';
  const raw = row[field.name];
  if (field.type === 'checkbox') return Boolean(raw);
  if (field.type === 'tags') {
    if (Array.isArray(raw)) return raw.join(', ');
    return raw ? String(raw) : '';
  }
  return raw === null || raw === undefined ? '' : String(raw);
}

function buildPayload(fields: FieldDef[], values: FormValues, mode: 'create' | 'edit') {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    if (mode === 'create' && field.editOnly) continue;
    if (mode === 'edit' && field.createOnly) continue;
    const value = values[field.name];
    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(value);
    } else if (field.type === 'tags') {
      payload[field.name] = String(value || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    } else if (field.type === 'number') {
      payload[field.name] = value === '' || value === undefined ? null : Number(value);
    } else {
      const text = String(value ?? '');
      payload[field.name] = field.name.endsWith('_id') && text === '' ? null : text;
    }
  }
  return payload;
}

export default function ResourcePage({
  resource,
  title,
  subtitle,
  columns,
  fields,
  filters = [],
  searchPlaceholder = 'Search…',
  createLabel = 'Add new',
  canCreate = true,
  emptyText = 'No records yet.',
  initialSort = 'created_at',
  initialOrder = 'desc'
}: Props) {
  const { api, canMutate } = useAdmin();
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(initialSort);
  const [order, setOrder] = useState<'asc' | 'desc'>(initialOrder);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<{ mode: 'create' | 'edit'; row?: Row } | null>(null);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 320);

  const filterKey = useMemo(() => JSON.stringify(filterValues), [filterValues]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const parsedFilters = JSON.parse(filterKey) as Record<string, string>;
      const data = await api<{ rows: Row[]; total: number }>(
        `/api/admin/resources/${resource}${buildQuery({
          search: debouncedSearch,
          page,
          pageSize,
          sort,
          order,
          ...parsedFilters
        })}`
      );
      setRows(data.rows || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load records.');
    } finally {
      setLoading(false);
    }
  }, [api, resource, debouncedSearch, filterKey, page, pageSize, sort, order]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filterKey]);

  const exportHref = `/api/admin/export${buildQuery({
    resource,
    search: debouncedSearch,
    sort,
    order,
    ...filterValues
  })}`;

  function openCreate() {
    const values: FormValues = {};
    for (const field of fields) {
      if (field.editOnly) continue;
      values[field.name] = initialValue(field, null);
    }
    setFormValues(values);
    setFormError('');
    setModal({ mode: 'create' });
  }

  function openEdit(row: Row) {
    const values: FormValues = {};
    for (const field of fields) {
      if (field.createOnly) continue;
      values[field.name] = initialValue(field, row);
    }
    setFormValues(values);
    setFormError('');
    setModal({ mode: 'edit', row });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal || saving) return;
    setSaving(true);
    setFormError('');
    try {
      const payload = buildPayload(fields, formValues, modal.mode);
      if (modal.mode === 'create') {
        await api(`/api/admin/resources/${resource}`, { method: 'POST', body: payload });
      } else {
        await api(`/api/admin/resources/${resource}`, {
          method: 'PATCH',
          body: { ...payload, id: modal.row?.id }
        });
      }
      setModal(null);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save the record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError('');
    try {
      await api(`/api/admin/resources/${resource}`, { method: 'DELETE', body: { id: deleteTarget.id } });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the record.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  function toggleSort(column: ColumnDef) {
    if (!column.sortKey) return;
    if (sort === column.sortKey) {
      setOrder((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSort(column.sortKey);
      setOrder('asc');
    }
    setPage(1);
  }

  const activeFields = fields.filter((field) => (modal?.mode === 'create' ? !field.editOnly : !field.createOnly));

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <>
            <a className="adm-btn adm-btn-ghost adm-btn-sm" href={exportHref} target="_blank" rel="noopener noreferrer">
              Export CSV
            </a>
            {canCreate && canMutate ? (
              <button type="button" className="adm-btn adm-btn-sm" onClick={openCreate}>
                + {createLabel}
              </button>
            ) : null}
          </>
        }
      />

      <ErrorBanner message={error} />

      <div className="adm-toolbar">
        <input
          className="adm-input adm-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Search"
        />
        {filters.map((filter) => (
          <select
            key={filter.name}
            className="adm-select"
            aria-label={filter.label}
            value={filterValues[filter.name] || ''}
            onChange={(event) =>
              setFilterValues((current) => ({ ...current, [filter.name]: event.target.value }))
            }
          >
            <option value="">{filter.label}: All</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ))}
        <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading && rows.length === 0 ? (
        <Loading />
      ) : rows.length === 0 ? (
        <div className="adm-card">
          <div className="adm-empty">{emptyText}</div>
        </div>
      ) : (
        <>
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} style={column.width ? { width: column.width } : undefined}>
                      {column.sortKey ? (
                        <button type="button" onClick={() => toggleSort(column)}>
                          {column.label}
                          {sort === column.sortKey ? (order === 'asc' ? ' ↑' : ' ↓') : ''}
                        </button>
                      ) : (
                        column.label
                      )}
                    </th>
                  ))}
                  {canMutate ? <th style={{ width: 130 }}>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={String(row.id)}>
                    {columns.map((column) => (
                      <td key={column.key}>
                        {column.render ? column.render(row) : String(row[column.key] ?? '—')}
                      </td>
                    ))}
                    {canMutate ? (
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button type="button" className="adm-btn adm-btn-ghost adm-btn-sm" onClick={() => openEdit(row)}>
                            Edit
                          </button>
                          <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => setDeleteTarget(row)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pageSize={pageSize} total={total} onPage={setPage} />
        </>
      )}

      {!canMutate ? (
        <p style={{ marginTop: 12, fontSize: 12, color: '#6c6a62' }}>
          Your role is read-only. You can view and export records, but not change them.
        </p>
      ) : null}

      {modal ? (
        <Modal
          title={modal.mode === 'create' ? createLabel : 'Edit record'}
          subtitle={modal.mode === 'create' ? `Create a new ${resource} record.` : `ID ${String(modal.row?.id ?? '')}`}
          onClose={() => setModal(null)}
          wide
        >
          <form onSubmit={handleSubmit}>
            <ErrorBanner message={formError} />
            <div className="adm-form-grid">
              {activeFields.map((field) => {
                if (field.type === 'checkbox') {
                  return (
                    <label key={field.name} className={`adm-check ${field.wide ? 'adm-col-span' : ''}`}>
                      <input
                        type="checkbox"
                        checked={Boolean(formValues[field.name])}
                        onChange={(event) =>
                          setFormValues((current) => ({ ...current, [field.name]: event.target.checked }))
                        }
                      />
                      {field.label}
                    </label>
                  );
                }
                return (
                  <label key={field.name} className={`adm-field ${field.wide || field.type === 'textarea' ? 'adm-col-span' : ''}`}>
                    <span>{field.label}</span>
                    {field.type === 'textarea' ? (
                      <textarea
                        className="adm-textarea"
                        rows={field.name === 'content' ? 12 : 4}
                        value={String(formValues[field.name] ?? '')}
                        placeholder={field.placeholder}
                        required={field.required}
                        onChange={(event) =>
                          setFormValues((current) => ({ ...current, [field.name]: event.target.value }))
                        }
                      />
                    ) : field.type === 'select' ? (
                      <select
                        className="adm-select"
                        value={String(formValues[field.name] ?? '')}
                        required={field.required}
                        onChange={(event) =>
                          setFormValues((current) => ({ ...current, [field.name]: event.target.value }))
                        }
                      >
                        {(field.options || []).map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        className="adm-input"
                        type={field.type === 'tags' ? 'text' : field.type}
                        value={String(formValues[field.name] ?? '')}
                        placeholder={field.placeholder || (field.type === 'tags' ? 'Comma-separated values' : undefined)}
                        required={field.required}
                        onChange={(event) =>
                          setFormValues((current) => ({ ...current, [field.name]: event.target.value }))
                        }
                      />
                    )}
                    {field.help ? <p className="adm-field-help">{field.help}</p> : null}
                  </label>
                );
              })}
            </div>
            <div className="adm-modal-actions">
              <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button type="submit" className="adm-btn" disabled={saving}>
                {saving ? 'Saving…' : modal.mode === 'create' ? 'Create' : 'Save changes'}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {deleteTarget ? (
        <Modal title="Delete record?" subtitle={`ID ${String(deleteTarget.id)}`} onClose={() => setDeleteTarget(null)}>
          <p style={{ margin: '0 0 8px', lineHeight: 1.55 }}>
            This permanently removes the record from the database. Linked records may also be cleared.
          </p>
          <div className="adm-modal-actions">
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button type="button" className="adm-btn adm-btn-danger" onClick={() => void handleDelete()} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete permanently'}
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}

export function formatCellDate(value: unknown) {
  return formatDate(value);
}
