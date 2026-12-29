'use client';

import React, { useMemo, useState } from 'react';
import { AuditEntry, Medicine, PharmacyOrder, Prescription, daysToExpiry, expiryRisk, seedExpenses, seedSalesHistory, seedSuppliers, stockOf } from './data';
import { money } from '../_lib/demoSession';
import { orderDateLabel, totalsFor } from './logic';

type Tab = 'dashboard' | 'orders' | 'pos' | 'inventory' | 'prescriptions' | 'insights' | 'audit';

type Props = {
  medicines: Medicine[];
  orders: PharmacyOrder[];
  prescriptions: Prescription[];
  audits: AuditEntry[];
  onSale: (
    lines: { medicineId: string; qty: number }[],
    customer: { name: string; phone: string },
    payment: string,
    discount: number
  ) => { error?: string; order?: PharmacyOrder };
  onAdvance: (id: string) => void;
  onStockDesk: () => void;
  onCancel: (id: string) => void;
  onInvoice: (id: string) => void;
  onReviewRx: (id: string, status: 'approved' | 'query') => void;
};

const tabs: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'orders', label: 'Orders' },
  { id: 'pos', label: 'POS & billing' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'insights', label: 'AI insights' },
  { id: 'audit', label: 'Audit log' }
];

const statusLabel: Record<PharmacyOrder['status'], string> = {
  new: 'New',
  packing: 'Packing',
  ready: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

export default function PharmacyOS(props: Props) {
  const { medicines, orders, prescriptions, audits } = props;
  const [tab, setTab] = useState<Tab>('dashboard');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const stockValue = medicines.reduce(
    (sum, medicine) => sum + medicine.batches.reduce((inner, batch) => inner + batch.qty * batch.purchase, 0),
    0
  );
  const lowStock = medicines.filter((medicine) => stockOf(medicine) <= medicine.reorder);
  const expiring = medicines.filter(expiryRisk);
  const completed = orders.filter((order) => order.status === 'completed');
  const revenue = completed.reduce((sum, order) => sum + order.total, 0);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return medicines.filter((medicine) => {
      const inCategory = category === 'All' || medicine.category === category;
      const inSearch =
        !term ||
        [medicine.name, medicine.generic, medicine.sku, medicine.barcode, medicine.manufacturer]
          .join(' ')
          .toLowerCase()
          .includes(term);
      return inCategory && inSearch;
    });
  }, [medicines, search, category]);

  return (
    <div className="mn-os">
      <aside className="mn-os-side">
        <div className="mn-os-brand">
          <span aria-hidden="true">✚</span>
          <div>
            <strong>MediNova OS</strong>
            <small>Demo pharmacy · Bandra</small>
          </div>
        </div>
        <nav aria-label="Pharmacy administration">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? 'is-active' : ''}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.id === 'orders' && orders.filter((order) => order.status !== 'completed' && order.status !== 'cancelled').length > 0 ? (
                <i>{orders.filter((order) => order.status !== 'completed' && order.status !== 'cancelled').length}</i>
              ) : null}
              {item.id === 'inventory' && lowStock.length > 0 ? <i className="is-warn">{lowStock.length}</i> : null}
            </button>
          ))}
          <button type="button" onClick={props.onStockDesk}>Purchasing & stock control</button>
        </nav>
        <div className="mn-os-sidefoot">
          <span className="mn-os-live">
            <i aria-hidden="true" /> Isolated demo data
          </span>
          <p>No real medicines, prescriptions or customer records are used.</p>
        </div>
      </aside>

      <div className="mn-os-main">
        <header className="mn-os-top">
          <div>
            <span className="mn-os-eyebrow">Pharmacy operations</span>
            <h2>{tabs.find((item) => item.id === tab)?.label}</h2>
          </div>
          <div className="mn-os-top-actions">
            <label className="mn-os-search">
              <span className="sr-only">Search medicines by name, SKU or barcode</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, SKU, barcode…"
              />
            </label>
            <span className="mn-os-notify" aria-label="Notifications">
              🔔
              <i>{lowStock.length + expiring.length}</i>
            </span>
            <span className="mn-os-user">AR</span>
          </div>
        </header>

        {tab === 'dashboard' ? (
          <div className="mn-os-body">
            <div className="mn-kpis">
              <article className="mn-kpi">
                <span>Revenue · demo sales</span>
                <strong>{money(revenue + 84600)}</strong>
                <small>Seeded baseline + today’s completed orders</small>
              </article>
              <article className="mn-kpi">
                <span>Open orders</span>
                <strong>{orders.filter((order) => order.status === 'new' || order.status === 'packing' || order.status === 'ready').length}</strong>
                <small>{completed.length} completed in this session</small>
              </article>
              <article className="mn-kpi">
                <span>Inventory value</span>
                <strong>{money(stockValue)}</strong>
                <small>Purchase price × batch quantity</small>
              </article>
              <article className="mn-kpi mn-kpi--warn">
                <span>Needs attention</span>
                <strong>{lowStock.length} low · {expiring.length} expiry</strong>
                <small>Below reorder threshold or within 120 days</small>
              </article>
            </div>

            <div className="mn-grid-2">
              <section className="mn-panel">
                <div className="mn-panel-head">
                  <h3>Sales trend</h3>
                  <span>Seeded demo history + this session</span>
                </div>
                <div className="mn-bars" role="img" aria-label="Monthly sales chart for July to December, demo data">
                  {seedSalesHistory.map((month) => {
                    const max = Math.max(...seedSalesHistory.map((item) => item.value), 300000);
                    return (
                      <div className="mn-bar" key={month.label}>
                        <span style={{ height: `${Math.max(12, (month.value / max) * 100)}%` }} />
                        <small>{month.label}</small>
                      </div>
                    );
                  })}
                </div>
                <div className="mn-mini-stats">
                  <span>
                    <strong>{money(284300)}</strong> best seeded month
                  </span>
                  <span>
                    <strong>+6.2%</strong> three-month average trend
                  </span>
                </div>
              </section>

              <section className="mn-panel">
                <div className="mn-panel-head">
                  <h3>Recent orders</h3>
                  <button type="button" className="mn-link" onClick={() => setTab('orders')}>
                    View all
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="mn-empty">No orders yet. Place one from the storefront or POS, then come back.</p>
                ) : (
                  <ul className="mn-order-list">
                    {[...orders].reverse().slice(0, 5).map((order) => (
                      <li key={order.id}>
                        <span>
                          <strong>{order.id}</strong>
                          <small>{order.customer} · {order.channel}</small>
                        </span>
                        <span className={`mn-status is-${order.status}`}>{statusLabel[order.status]}</span>
                        <b>{money(order.total)}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="mn-grid-2">
              <section className="mn-panel">
                <div className="mn-panel-head">
                  <h3>Low-stock alerts</h3>
                  <span>Reorder threshold</span>
                </div>
                <table className="mn-table">
                  <thead>
                    <tr><th>Medicine</th><th>Stock</th><th>Reorder</th><th>Suggested</th></tr>
                  </thead>
                  <tbody>
                    {lowStock.length === 0 ? (
                      <tr><td colSpan={4} className="mn-empty">All medicines are above their reorder threshold.</td></tr>
                    ) : (
                      lowStock.map((medicine) => (
                        <tr key={medicine.id}>
                          <td>{medicine.name}</td>
                          <td>{stockOf(medicine)}</td>
                          <td>{medicine.reorder}</td>
                          <td><strong>{Math.max(medicine.reorder * 2 - stockOf(medicine), medicine.reorder)}</strong></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </section>

              <section className="mn-panel">
                <div className="mn-panel-head">
                  <h3>Near expiry</h3>
                  <span>Batch level · FEFO</span>
                </div>
                <ul className="mn-expiry">
                  {expiring.length === 0 ? (
                    <li className="mn-empty">No batch expires within 120 days.</li>
                  ) : (
                    expiring.map((medicine) => (
                      <li key={medicine.id}>
                        <span>
                          <strong>{medicine.name}</strong>
                          <small>
                            {medicine.batches
                              .filter((batch) => daysToExpiry(batch.expiry) <= 120)
                              .map((batch) => `${batch.batch} · ${batch.expiry} · ${batch.qty} units`)
                              .join(' / ')}
                          </small>
                        </span>
                        <b>{Math.min(...medicine.batches.map((batch) => daysToExpiry(batch.expiry)))}d</b>
                      </li>
                    ))
                  )}
                </ul>
              </section>
            </div>

            <div className="mn-grid-3">
              <section className="mn-panel">
                <h3>Suppliers</h3>
                <ul className="mn-simple">
                  {seedSuppliers.map((supplier) => (
                    <li key={supplier.name}>
                      <strong>{supplier.name}</strong>
                      <small>{supplier.lead} lead · {supplier.terms}</small>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="mn-panel">
                <h3>Expenses</h3>
                <ul className="mn-simple">
                  {seedExpenses.map((expense) => (
                    <li key={expense.id}>
                      <strong>{money(expense.amount)}</strong>
                      <small>{expense.label}</small>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="mn-panel">
                <h3>Top sellers</h3>
                <ol className="mn-ranked">
                  {['Paracetamol 650', 'ORS electrolyte', 'Vitamin D3 60K', 'Cetirizine 10'].map((name, index) => (
                    <li key={name}><span>{index + 1}</span>{name}</li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        ) : null}

        {tab === 'orders' ? (
          <div className="mn-os-body">
            <section className="mn-panel">
              <div className="mn-panel-head">
                <h3>Orders</h3>
                <span>{orders.length} in this demo session</span>
              </div>
              {orders.length === 0 ? (
                <p className="mn-empty">
                  No orders yet. Place an order on the storefront, then return here to process it and generate an invoice.
                </p>
              ) : (
                <div className="mn-table-wrap">
                  <table className="mn-table">
                    <thead>
                      <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Invoice</th></tr>
                    </thead>
                    <tbody>
                      {[...orders].reverse().map((order) => (
                        <tr key={order.id}>
                          <td>
                            <strong>{order.id}</strong>
                            <small className="mn-cell-note">{orderDateLabel(order.createdAt)} · {order.channel}</small>
                          </td>
                          <td>{order.customer}<small className="mn-cell-note">{order.phone}</small></td>
                          <td>{order.lines.reduce((sum, line) => sum + line.qty, 0)}</td>
                          <td><strong>{money(order.total)}</strong></td>
                          <td><span className={`mn-status is-${order.status}`}>{statusLabel[order.status]}</span></td>
                          <td>
                            <div className="mn-row-actions">
                              {order.status !== 'completed' && order.status !== 'cancelled' ? (
                                <>
                                  <button type="button" className="mn-btn mn-btn--sm" onClick={() => props.onAdvance(order.id)}>
                                    {order.status === 'ready' ? 'Complete sale' : 'Advance'}
                                  </button>
                                  <button type="button" className="mn-btn mn-btn--ghost mn-btn--sm" onClick={() => props.onCancel(order.id)}>
                                    Cancel
                                  </button>
                                </>
                              ) : null}
                              {order.invoiceNo ? (
                                <button type="button" className="mn-btn mn-btn--ghost mn-btn--sm" onClick={() => props.onInvoice(order.id)}>
                                  View invoice
                                </button>
                              ) : order.status === 'completed' ? (
                                <button type="button" className="mn-btn mn-btn--ghost mn-btn--sm" onClick={() => props.onInvoice(order.id)}>
                                  Generate invoice
                                </button>
                              ) : (
                                <span className="mn-muted">After completion</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        ) : null}

        {tab === 'pos' ? <POS {...props} /> : null}

        {tab === 'inventory' ? (
          <div className="mn-os-body">
            <div className="mn-filter-row">
              <div className="mn-chips">
                {['All', 'Pain relief', 'Cold & flu', 'Gut health', 'Vitamins', 'Diabetes care', 'Skin care', 'First aid'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={category === item ? 'is-active' : ''}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <span className="mn-muted">{filtered.length} of {medicines.length} medicines</span>
            </div>
            <section className="mn-panel">
              <div className="mn-table-wrap">
                <table className="mn-table">
                  <thead>
                    <tr>
                      <th>Medicine</th><th>Category</th><th>Batches</th><th>Stock</th><th>Price</th><th>Tax</th><th>Supplier</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((medicine) => {
                      const stock = stockOf(medicine);
                      return (
                        <tr key={medicine.id}>
                          <td>
                            <strong>{medicine.name}</strong>
                            <small className="mn-cell-note">{medicine.generic} · {medicine.sku}</small>
                          </td>
                          <td>{medicine.category}</td>
                          <td>
                            {medicine.batches.map((batch) => (
                              <small className="mn-cell-note" key={batch.batch}>
                                {batch.batch} · exp {batch.expiry} · {batch.qty}
                              </small>
                            ))}
                          </td>
                          <td>
                            <span className={stock <= medicine.reorder ? 'mn-stock is-low' : 'mn-stock'}>{stock}</span>
                          </td>
                          <td>{money(medicine.price)}</td>
                          <td>{medicine.taxRate}%</td>
                          <td>{medicine.supplier}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : null}

        {tab === 'prescriptions' ? (
          <div className="mn-os-body">
            <section className="mn-panel">
              <div className="mn-panel-head">
                <h3>Prescription review queue</h3>
                <span>Demo only · no real uploads</span>
              </div>
              <p className="mn-note">
                Prescription review is a workflow demonstration. It does not give medical advice, approve
                medicines or replace a qualified pharmacist.
              </p>
              <ul className="mn-rx-list">
                {prescriptions.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.id} · {item.customer}</strong>
                      <small>{item.note}</small>
                      <small>{item.createdAt}</small>
                    </div>
                    {item.status === 'pending' ? (
                      <div className="mn-row-actions">
                        <button type="button" className="mn-btn mn-btn--sm" onClick={() => props.onReviewRx(item.id, 'approved')}>
                          Mark reviewed
                        </button>
                        <button type="button" className="mn-btn mn-btn--ghost mn-btn--sm" onClick={() => props.onReviewRx(item.id, 'query')}>
                          Ask for a query
                        </button>
                      </div>
                    ) : (
                      <span className={`mn-status is-${item.status}`}>{item.status === 'approved' ? 'Reviewed' : 'Query sent'}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}

        {tab === 'insights' ? <Insights medicines={medicines} orders={orders} /> : null}

        {tab === 'audit' ? (
          <div className="mn-os-body">
            <section className="mn-panel">
              <div className="mn-panel-head">
                <h3>Audit history</h3>
                <span>{audits.length} events in this session</span>
              </div>
              <ul className="mn-audit">
                {audits.length === 0 ? (
                  <li className="mn-empty">No actions yet. Orders, invoices and stock changes appear here.</li>
                ) : (
                  audits.map((entry) => (
                    <li key={entry.id}>
                      <span>{entry.at}</span>
                      <strong>{entry.action}</strong>
                      <small>{entry.detail}</small>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function POS(props: Props) {
  const [term, setTerm] = useState('');
  const [lines, setLines] = useState<{ medicineId: string; qty: number }[]>([]);
  const [discount, setDiscount] = useState(0);
  const [customer, setCustomer] = useState('Walk-in customer');
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState('Cash');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const matches = useMemo(() => {
    const value = term.trim().toLowerCase();
    if (!value) return props.medicines.slice(0, 6);
    return props.medicines.filter((medicine) =>
      [medicine.name, medicine.sku, medicine.barcode, medicine.generic]
        .join(' ')
        .toLowerCase()
        .includes(value)
    );
  }, [term, props.medicines]);

  const detailed = lines
    .map((line) => {
      const medicine = props.medicines.find((item) => item.id === line.medicineId);
      if (!medicine) return null;
      return {
        medicineId: medicine.id,
        name: medicine.name,
        qty: line.qty,
        price: medicine.price,
        taxRate: medicine.taxRate,
        batch: [...medicine.batches].sort((a, b) => a.expiry.localeCompare(b.expiry))[0]?.batch ?? '—'
      };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
  const totals = totalsFor(detailed, discount);

  function add(medicine: Medicine) {
    setLines((current) => {
      const existing = current.find((line) => line.medicineId === medicine.id);
      if (existing) return current.map((line) => (line.medicineId === medicine.id ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { medicineId: medicine.id, qty: 1 }];
    });
    setTerm('');
    setMessage(null);
  }

  function change(id: string, delta: number) {
    setLines((current) =>
      current
        .map((line) => (line.medicineId === id ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  }

  function complete() {
    if (lines.length === 0) return;
    const result = props.onSale(lines, { name: customer, phone }, payment, discount);
    if (result.error) {
      setMessage({ ok: false, text: result.error });
      return;
    }
    setMessage({
      ok: true,
      text: `Sale ${result.order?.id} completed. Stock updated, invoice ${result.order?.invoiceNo} generated.`
    });
    setLines([]);
    setDiscount(0);
  }

  return (
    <div className="mn-os-body mn-pos">
      <section className="mn-panel">
        <div className="mn-panel-head">
          <h3>Smart billing</h3>
          <span>Barcode, SKU or name search</span>
        </div>
        <label className="mn-pos-search">
          <span className="sr-only">Search or scan a medicine</span>
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Scan barcode or type a medicine name…"
            autoComplete="off"
          />
          <span aria-hidden="true">⌕</span>
        </label>
        <div className="mn-pos-results">
          {matches.map((medicine) => {
            const stock = stockOf(medicine);
            const firstBatch = [...medicine.batches].sort((a, b) => a.expiry.localeCompare(b.expiry))[0];
            return (
              <button type="button" key={medicine.id} onClick={() => add(medicine)} disabled={stock === 0}>
                <span>
                  <strong>{medicine.name}</strong>
                  <small>{medicine.pack} · {firstBatch?.batch} · exp {firstBatch?.expiry} · {stock} in stock</small>
                </span>
                <b>{money(medicine.price)}</b>
              </button>
            );
          })}
          {matches.length === 0 ? <p className="mn-empty">No medicine matches “{term}”.</p> : null}
        </div>

        <div className="mn-pos-lines">
          {detailed.length === 0 ? (
            <p className="mn-empty">The bill is empty. Search above to add a medicine.</p>
          ) : (
            detailed.map((line) => (
              <div className="mn-pos-line" key={line.medicineId}>
                <span>
                  <strong>{line.name}</strong>
                  <small>Batch {line.batch} · GST {line.taxRate}%</small>
                </span>
                <span className="mn-qty">
                  <button type="button" aria-label={`Remove one ${line.name}`} onClick={() => change(line.medicineId, -1)}>−</button>
                  <b>{line.qty}</b>
                  <button type="button" aria-label={`Add one ${line.name}`} onClick={() => change(line.medicineId, 1)}>+</button>
                </span>
                <b>{money(line.price * line.qty)}</b>
              </div>
            ))
          )}
        </div>
      </section>

      <aside className="mn-panel mn-checkout">
        <h3>Payment</h3>
        <div className="mn-totals">
          <span>Subtotal <b>{money(totals.subtotal + totals.discount)}</b></span>
          <span>Discount <b>{money(totals.discount)}</b></span>
          <span>GST <b>{money(totals.gst)}</b></span>
          <span className="mn-totals-grand">Total <b>{money(totals.total)}</b></span>
        </div>
        <label className="mn-field">
          <span>Discount (₹)</span>
          <input
            type="number"
            min={0}
            value={discount || ''}
            onChange={(event) => setDiscount(Math.max(0, Number(event.target.value) || 0))}
            placeholder="0"
          />
        </label>
        <label className="mn-field">
          <span>Customer</span>
          <input value={customer} onChange={(event) => setCustomer(event.target.value)} />
        </label>
        <label className="mn-field">
          <span>Phone</span>
          <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Optional" />
        </label>
        <div className="mn-pay">
          {['Cash', 'Card', 'UPI (demo)'].map((method) => (
            <button
              key={method}
              type="button"
              className={payment === method ? 'is-active' : ''}
              onClick={() => setPayment(method)}
            >
              {method}
            </button>
          ))}
        </div>
        <button type="button" className="mn-btn mn-btn--wide" onClick={complete} disabled={lines.length === 0}>
          Complete sale · {money(totals.total)}
        </button>
        <p className="mn-note">
          Demo payment only. Stock is validated and reduced batch by batch (first expiry first out) before the
          invoice is created.
        </p>
        {message ? (
          <p className={message.ok ? 'mn-pos-msg is-ok' : 'mn-pos-msg is-error'} role="status">
            {message.text}
          </p>
        ) : null}
      </aside>
    </div>
  );
}

function Insights({ medicines, orders }: { medicines: Medicine[]; orders: PharmacyOrder[] }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  const reorders = medicines
    .filter((medicine) => stockOf(medicine) <= medicine.reorder)
    .map((medicine) => ({
      name: medicine.name,
      suggested: Math.max(medicine.reorder * 2 - stockOf(medicine), medicine.reorder),
      supplier: medicine.supplier
    }));

  const risks = medicines.flatMap((medicine) =>
    medicine.batches
      .filter((batch) => daysToExpiry(batch.expiry) <= 120 && batch.qty > 0)
      .map((batch) => ({ name: medicine.name, ...batch, days: daysToExpiry(batch.expiry) }))
  );

  const nextMonth = Math.round(
    (seedSalesHistory.slice(-3).reduce((sum, item) => sum + item.value, 0) / 3) * 1.062
  );

  function ask(event: React.FormEvent) {
    event.preventDefault();
    const value = question.trim().toLowerCase();
    if (!value) {
      setAnswer('');
      return;
    }
    const totalRevenue = orders.filter((order) => order.status === 'completed').reduce((sum, order) => sum + order.total, 0);
    if (/expir|risk|shelf/.test(value)) {
      setAnswer(
        risks.length === 0
          ? 'No batch expires within the next 120 days in this demo inventory.'
          : `${risks.length} batch(es) expire within 120 days: ${risks
              .map((risk) => `${risk.name} batch ${risk.batch} in ${risk.days} days (${risk.qty} units)`)
              .join('; ')}. Consider a clearance or return to ${medicines.find((m) => m.name === risks[0].name)?.supplier}.`
      );
      return;
    }
    if (/low|reorder|stock|buy/.test(value)) {
      setAnswer(
        reorders.length === 0
          ? 'Every medicine is above its reorder threshold right now.'
          : `${reorders.length} medicine(s) are at or below the reorder threshold. Suggested purchase: ${reorders
              .map((item) => `${item.name} × ${item.suggested} from ${item.supplier}`)
              .join('; ')}.`
      );
      return;
    }
    if (/revenue|sale|earn|income/.test(value)) {
      setAnswer(
        `Completed demo sales in this session total ₹${totalRevenue.toLocaleString('en-IN')}. The seeded monthly baseline averages ₹2,38,933, and the three-month trend projects about ₹${nextMonth.toLocaleString('en-IN')} next month.`
      );
      return;
    }
    if (/order|packing|pending/.test(value)) {
      const open = orders.filter((order) => order.status === 'new' || order.status === 'packing' || order.status === 'ready');
      setAnswer(
        open.length === 0
          ? 'There are no open orders in this demo session.'
          : `${open.length} open order(s): ${open.map((order) => `${order.id} (${order.status}, ${order.customer})`).join('; ')}.`
      );
      return;
    }
    setAnswer(
      'I can answer questions about stock, reorders, expiry risk, revenue and open orders using the demo data on this page. Try “which batches expire soon?” or “what should I reorder?”.'
    );
  }

  return (
    <div className="mn-os-body">
      <div className="mn-ai-note">
        <strong>Rules-based analytics — not a live AI model</strong>
        <p>
          This demo has no external AI key configured, so every answer below is calculated from the demo
          database with transparent rules. No medical advice is generated.
        </p>
      </div>

      <div className="mn-grid-3">
        <section className="mn-panel mn-kpi-card">
          <span>Next-month demand</span>
          <strong>{money(nextMonth)}</strong>
          <small>Three-month moving average, +6.2% demo trend</small>
        </section>
        <section className="mn-panel mn-kpi-card">
          <span>Reorder suggestions</span>
          <strong>{reorders.length}</strong>
          <small>At or below reorder threshold</small>
        </section>
        <section className="mn-panel mn-kpi-card">
          <span>Expiry risk</span>
          <strong>{risks.length}</strong>
          <small>Batches within 120 days</small>
        </section>
      </div>

      <div className="mn-grid-2">
        <section className="mn-panel">
          <div className="mn-panel-head">
            <h3>Reorder plan</h3>
            <span>Suggested, not ordered</span>
          </div>
          <ul className="mn-simple">
            {reorders.length === 0 ? <li className="mn-empty">No reorders needed.</li> : null}
            {reorders.map((item) => (
              <li key={item.name}>
                <strong>{item.name} × {item.suggested}</strong>
                <small>{item.supplier}</small>
              </li>
            ))}
          </ul>
        </section>
        <section className="mn-panel">
          <div className="mn-panel-head">
            <h3>Expiry plan</h3>
            <span>First expiry first out</span>
          </div>
          <ul className="mn-simple">
            {risks.length === 0 ? <li className="mn-empty">No near-expiry batches.</li> : null}
            {risks.map((risk) => (
              <li key={`${risk.name}-${risk.batch}`}>
                <strong>{risk.name} · batch {risk.batch}</strong>
                <small>{risk.qty} units · expires in {risk.days} days</small>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mn-panel">
        <div className="mn-panel-head">
          <h3>Ask the demo data</h3>
          <span>Grounded in this session</span>
        </div>
        <form className="mn-ask" onSubmit={ask}>
          <label>
            <span className="sr-only">Ask a question about the pharmacy demo data</span>
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="e.g. Which medicines are low on stock?"
            />
          </label>
          <button type="submit" className="mn-btn">Ask</button>
        </form>
        {answer ? (
          <p className="mn-answer" role="status">{answer}</p>
        ) : (
          <div className="mn-suggest">
            {['Which batches expire soon?', 'What should I reorder?', 'How much revenue this session?', 'Any open orders?'].map((item) => (
              <button key={item} type="button" onClick={() => setQuestion(item)}>{item}</button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
