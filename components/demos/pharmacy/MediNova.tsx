'use client';

import ObjectScrollStory from '@/components/motion/ObjectScrollStory';
import React, { useEffect, useMemo, useState } from 'react';
import { demoDate, money, shortId, useDemoSession, useDemoState } from '../_lib/demoSession';
import {
  AuditEntry,
  Medicine,
  OrderLine,
  PharmacyOrder,
  Prescription,
  categories,
  seedMedicines,
  seedPrescriptions,
  stockOf
} from './data';
import { allocateStock, nextOrderId, orderDateLabel, totalsFor } from './logic';
import PharmacyOS from './PharmacyOS';
import StockDesk from './StockDesk';

type ShopLine = { medicineId: string; qty: number };

export default function MediNova({ onToast }: { onToast: (text: string) => void }) {
  const { sessionId, reset } = useDemoSession('medinova');
  const [view, setView] = useState<'store' | 'os' | 'stock'>('store');
  const [medicines, setMedicines, medsReady] = useDemoState<Medicine[]>('medinova', 'medicines', () => seedMedicines);
  const [orders, setOrders, ordersReady] = useDemoState<PharmacyOrder[]>('medinova', 'orders', () => []);
  const [prescriptions, setPrescriptions] = useDemoState<Prescription[]>('medinova', 'prescriptions', () => seedPrescriptions);
  const [audits, setAudits] = useDemoState<AuditEntry[]>('medinova', 'audits', () => []);
  const [cart, setCart] = useDemoState<ShopLine[]>('medinova', 'cart', () => []);

  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [placed, setPlaced] = useState<PharmacyOrder | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '', payment: 'Cash on delivery (demo)' });
  const [invoice, setInvoice] = useState<PharmacyOrder | null>(null);
  const [trackId, setTrackId] = useState('');
  const [tracked, setTracked] = useState<PharmacyOrder | null | 'missing'>(null);
  const [rxOpen, setRxOpen] = useState(false);
  const [rxNote, setRxNote] = useState('');
  const [rxName, setRxName] = useState('');

  const ready = medsReady && ordersReady;

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCartOpen(false);
        setInvoice(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen]);

  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    return medicines.filter((medicine) => {
      if (category !== 'All' && medicine.category !== category) return false;
      if (inStockOnly && stockOf(medicine) <= 0) return false;
      if (!term) return true;
      return [medicine.name, medicine.generic, medicine.manufacturer, medicine.category]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [medicines, search, category, inStockOnly]);

  const cartLines = cart
    .map((line) => {
      const medicine = medicines.find((item) => item.id === line.medicineId);
      if (!medicine) return null;
      return {
        medicine,
        qty: line.qty,
        total: medicine.price * line.qty
      };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
  const cartCount = cartLines.reduce((sum, line) => sum + line.qty, 0);
  const hasRx = cartLines.some((line) => line.medicine.rx);
  const cartSubtotal = cartLines.reduce((sum, line) => sum + line.total, 0);
  const cartGst = cartLines.reduce(
    (sum, line) => sum + Math.round((line.total * line.medicine.taxRate) / 100),
    0
  );

  function addAudit(action: string, detail: string) {
    setAudits((current) => [
      {
        id: shortId('AUD', 6),
        at: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
        action,
        detail
      },
      ...current
    ]);
  }

  function receiveStock(id:string,batch:string,expiry:string,qty:number){
    const med=medicines.find(m=>m.id===id); if(!med||!batch||!expiry||expiry<=new Date().toISOString().slice(0,10)||!Number.isInteger(qty)||qty<1||qty>1000)return 'Enter a valid future expiry, batch and quantity.';
    if(med.batches.some(b=>b.batch.toLowerCase()===batch.toLowerCase()))return 'This batch already exists. Enter a unique reference.';
    setMedicines(items=>items.map(m=>m.id===id?{...m,batches:[...m.batches,{batch,expiry,qty,purchase:m.batches[0]?.purchase??m.price}]}:m));addAudit('Stock received',`${med.name} · ${batch} · ${qty} units`);return `Received ${qty} units of ${med.name}. Inventory updated.`;
  }
  function addToCart(medicine: Medicine) {
    if (stockOf(medicine) <= 0) {
      onToast(`${medicine.name} is out of stock in this demo.`);
      return;
    }
    setCart((current) => {
      const existing = current.find((line) => line.medicineId === medicine.id);
      if (existing) return current.map((line) => (line.medicineId === medicine.id ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { medicineId: medicine.id, qty: 1 }];
    });
    onToast(`${medicine.name} added to your bag.`);
  }

  function changeQty(id: string, delta: number) {
    setCart((current) =>
      current
        .map((line) => (line.medicineId === id ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  }

  function buildLines(input: ShopLine[]): OrderLine[] {
    return input
      .map((line) => {
        const medicine = medicines.find((item) => item.id === line.medicineId);
        if (!medicine) return null;
        const batch = [...medicine.batches].sort((a, b) => a.expiry.localeCompare(b.expiry))[0];
        return {
          medicineId: medicine.id,
          name: medicine.name,
          qty: line.qty,
          price: medicine.price,
          taxRate: medicine.taxRate,
          batch: batch?.batch ?? '—'
        } satisfies OrderLine;
      })
      .filter((line): line is OrderLine => Boolean(line));
  }

  function createOrder(
    input: ShopLine[],
    customer: { name: string; phone: string; address: string },
    payment: string,
    channel: PharmacyOrder['channel'],
    status: PharmacyOrder['status']
  ): { error?: string; order?: PharmacyOrder } {
    const lines = buildLines(input);
    if (lines.length === 0) return { error: 'Add at least one medicine first.' };
    const allocation = allocateStock(medicines, lines);
    if ('error' in allocation) return { error: allocation.error };
    const totals = totalsFor(lines, 0);
    const order: PharmacyOrder = {
      id: nextOrderId(orders),
      customer: customer.name,
      phone: customer.phone || '—',
      address: customer.address || 'Counter sale, Bandra West',
      lines,
      subtotal: totals.subtotal,
      gst: totals.gst,
      total: totals.total,
      status,
      payment,
      channel,
      createdAt: new Date().toISOString(),
      invoiceNo: status === 'completed' ? shortId('INV-2026', 4) : undefined
    };
    setMedicines(allocation.medicines);
    setOrders((current) => [...current, order]);
    addAudit(
      status === 'completed' ? 'Sale completed' : 'Order placed',
      `${order.id} · ${order.customer} · ${money(order.total)} · stock reduced (FEFO)`
    );
    return { order };
  }

  function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    const result = createOrder(cart, form, form.payment, 'Storefront', 'new');
    if (result.error) {
      onToast(result.error);
      return;
    }
    setPlaced(result.order ?? null);
    setCart([]);
    setCheckout(false);
    setCartOpen(false);
    onToast(`Order ${result.order?.id} placed. Open the pharmacy dashboard to process it.`);
  }

  function posSale(
    lines: ShopLine[],
    customer: { name: string; phone: string },
    payment: string,
    discount: number
  ): { error?: string; order?: PharmacyOrder } {
    const detailed = buildLines(lines);
    if (detailed.length === 0) return { error: 'The bill is empty.' };
    const allocation = allocateStock(medicines, detailed);
    if ('error' in allocation) return { error: allocation.error };
    const totals = totalsFor(detailed, discount);
    const order: PharmacyOrder = {
      id: nextOrderId(orders),
      customer: customer.name || 'Walk-in customer',
      phone: customer.phone || '—',
      address: 'Counter sale, Bandra West',
      lines: detailed,
      subtotal: totals.subtotal,
      gst: totals.gst,
      total: totals.total,
      status: 'completed',
      payment,
      channel: 'POS',
      createdAt: new Date().toISOString(),
      invoiceNo: shortId('INV-2026', 4)
    };
    setMedicines(allocation.medicines);
    setOrders((current) => [...current, order]);
    addAudit('POS sale completed', `${order.id} · ${order.payment} · ${money(order.total)} · invoice ${order.invoiceNo}`);
    return { order };
  }

  function advance(id: string) {
    setOrders((current) =>
      current.map((order) => {
        if (order.id !== id) return order;
        const next: PharmacyOrder['status'] =
          order.status === 'new' ? 'packing' : order.status === 'packing' ? 'ready' : 'completed';
        if (next === 'completed') {
          addAudit('Invoice generated', `${order.id} · ${order.customer} · ${money(order.total)}`);
          return { ...order, status: next, invoiceNo: order.invoiceNo ?? shortId('INV-2026', 4) };
        }
        addAudit('Order status changed', `${order.id} → ${next}`);
        return { ...order, status: next };
      })
    );
  }

  function cancel(id: string) {
    const order = orders.find((item) => item.id === id);
    if (!order || order.status === 'cancelled' || order.status === 'completed') return;
    // Return reserved stock to the batches it came from.
    setMedicines((list) =>
      list.map((medicine) => ({
        ...medicine,
        batches: medicine.batches.map((batch) => {
          const line = order.lines.find((item) => item.medicineId === medicine.id && item.batch === batch.batch);
          return line ? { ...batch, qty: batch.qty + line.qty } : batch;
        })
      }))
    );
    setOrders((current) => current.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)));
    addAudit('Order cancelled', `${order.id} · stock returned`);
  }

  function reviewRx(id: string, status: 'approved' | 'query') {
    setPrescriptions((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    addAudit('Prescription reviewed', `${id} → ${status}`);
    onToast(status === 'approved' ? `${id} marked reviewed (demo only).` : `Query sent for ${id} (demo only).`);
  }

  function requestReview(event: React.FormEvent) {
    event.preventDefault();
    const prescription: Prescription = {
      id: `RX-${shortId('', 4)}`,
      customer: rxName || 'Demo customer',
      note: rxNote || 'Customer requested a prescription review. No document was uploaded.',
      status: 'pending',
      createdAt: 'Just now'
    };
    setPrescriptions((current) => [prescription, ...current]);
    addAudit('Prescription review requested', prescription.id);
    setRxOpen(false);
    setRxNote('');
    setRxName('');
    onToast('Prescription review requested (demo). No document was uploaded.');
  }

  function track(event: React.FormEvent) {
    event.preventDefault();
    const found = orders.find((order) => order.id.toLowerCase() === trackId.trim().toLowerCase());
    setTracked(found ?? 'missing');
  }

  const viewCartTotals = totalsFor(buildLines(cart), 0);

  return (
    <div className="mn">
      <div className="mn-demo-banner">
        <span>
          <i aria-hidden="true" /> MediNova — pharmacy demo · isolated session{' '}
          <b>{sessionId ? sessionId.slice(0, 8) : 'starting'}</b>
        </span>
        <span className="mn-demo-banner-actions">
          <button type="button" onClick={() => setView(view === 'store' ? 'os' : 'store')}>
            {view === 'store' ? 'Open Pharmacy OS' : 'Open storefront'} ↗
          </button>
          <button type="button" onClick={reset}>Reset demo</button>
        </span>
      </div>

      {view === 'store' ? (
        <>
          <header className="mn-nav">
            <a href="#mn-top" className="mn-brand">
              <span className="mn-brand-mark" aria-hidden="true">✚</span>
              Medi<span>Nova</span>
            </a>
            <nav aria-label="MediNova sections">
              <a href="#mn-shop">Shop medicines</a>
              <a href="#mn-care">Care</a>
              <a href="#mn-rx">Prescriptions</a>
              <a href="#mn-track">Track order</a>
            </nav>
            <div className="mn-nav-actions">
              <button type="button" className="mn-nav-os" onClick={() => setView('os')}>
                Pharmacy OS
              </button>
              <button type="button" className="mn-cart-btn" onClick={() => { setCartOpen(true); setCheckout(false); }} aria-label={`Open bag, ${cartCount} items`}>
                Bag {cartCount > 0 ? <i>{cartCount}</i> : null}
              </button>
            </div>
          </header>

          <section className="mn-hero" id="mn-top">
            <div className="mn-shell mn-hero-grid">
              <div className="mn-hero-copy">
                <p className="mn-eyebrow">Your neighbourhood pharmacy · Bandra West</p>
                <h1>
                  Care that fits
                  <br />
                  <em>your everyday.</em>
                </h1>
                <p>
                  Everyday medicines, wellness essentials and a pharmacist who answers. Order for home
                  delivery, or collect from the counter in fifteen minutes.
                </p>
                <div className="mn-hero-actions">
                  <a href="#mn-shop" className="mn-btn">Shop medicines <span aria-hidden="true">↗</span></a>
                  <button type="button" className="mn-btn mn-btn--ghost" onClick={() => setRxOpen(true)}>
                    Ask about a prescription
                  </button>
                </div>
                <ul className="mn-hero-trust">
                  <li><strong>24/7</strong> licensed pharmacist</li>
                  <li><strong>15 min</strong> pickup</li>
                  <li><strong>Genuine</strong> sourced stock</li>
                </ul>
              </div>
              <figure className="mn-hero-media">
                <img src="/assets/demos/pharmacy/hero.jpg" alt="Tablets and medicine packaging photographed on a clean surface" width="1200" height="1000" />
                <figcaption>
                  <span>Open now</span>
                  <strong>Until 11:00 pm</strong>
                  <small>14 Carter Road, Bandra West · Demo store</small>
                </figcaption>
                <div className="mn-hero-card">
                  <span aria-hidden="true">℞</span>
                  <div>
                    <strong>Prescription review</strong>
                    <small>Send a request and a pharmacist reviews it.</small>
                  </div>
                </div>
              </figure>
            </div>
          </section>
      <ObjectScrollStory slug="medinova" onExplore={()=>setView('os')} />
      <div className="sk50-demo-access mn-shell"><button type="button" onClick={()=>{setView('os');window.scrollTo({top:0,behavior:'smooth'})}}>Open Pharmacy OS</button><button type="button" onClick={()=>{setView('stock');window.scrollTo({top:0,behavior:'smooth'})}}>Purchasing & stock control</button></div>


          <section className="mn-shop" id="mn-shop" aria-labelledby="mn-shop-title">
            <div className="mn-shell">
              <div className="mn-sec-head">
                <div>
                  <p className="mn-eyebrow mn-eyebrow--dark">The shelf</p>
                  <h2 id="mn-shop-title">Everyday care, <em>clearly labelled.</em></h2>
                </div>
                <p>
                  Search the demo catalogue and filter by category. Prescription medicines are marked ℞ and
                  are never dispensed automatically in this demo.
                </p>
              </div>

              <div className="mn-shop-tools">
                <label className="mn-shop-search">
                  <span className="sr-only">Search medicines</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search medicine, salt or brand…"
                  />
                </label>
                <label className="mn-check">
                  <input type="checkbox" checked={inStockOnly} onChange={(event) => setInStockOnly(event.target.checked)} />
                  In stock only
                </label>
              </div>
              <div className="mn-chips mn-chips--light" role="group" aria-label="Medicine categories">
                {categories.map((item) => (
                  <button key={item} type="button" className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>
                    {item}
                  </button>
                ))}
              </div>

              <div className="mn-product-grid">
                {items.map((medicine) => {
                  const stock = stockOf(medicine);
                  return (
                    <article className="mn-product" key={medicine.id}>
                      <div className="mn-product-top">
                        <span className="mn-product-form">{medicine.form}</span>
                        {medicine.rx ? <span className="mn-rx">℞ Rx</span> : <span className="mn-otc">OTC</span>}
                      </div>
                      <h3>{medicine.name}</h3>
                      <p>{medicine.generic}</p>
                      <span className="mn-product-pack">{medicine.pack} · {medicine.manufacturer}</span>
                      <div className="mn-product-foot">
                        <span>
                          <strong>{money(medicine.price)}</strong>
                          <small className={stock <= medicine.reorder ? 'is-low' : ''}>
                            {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                          </small>
                        </span>
                        <button
                          type="button"
                          className="mn-add"
                          onClick={() => addToCart(medicine)}
                          disabled={stock === 0}
                        >
                          Add <span aria-hidden="true">+</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {items.length === 0 ? (
                <p className="mn-empty">No medicines match those filters. Try another category or clear the search.</p>
              ) : null}
              <p className="mn-disclaimer">
                Demo catalogue with fictional prices and stock. Nothing here is for sale. No medical advice is
                provided. Always speak to a qualified pharmacist or doctor.
              </p>
            </div>
          </section>

          <section className="mn-care" id="mn-care">
            <div className="mn-shell mn-care-grid">
              <figure className="mn-care-media">
                <img src="/assets/demos/pharmacy/pharmacist.jpg" alt="A pharmacist reviewing stock in a dispensary" width="1200" height="900" loading="lazy" />
              </figure>
              <div className="mn-care-copy">
                <p className="mn-eyebrow">The people</p>
                <h2>Answers from a <em>real pharmacist.</em></h2>
                <p>
                  Our demo counter is staffed by a licensed pharmacist who reviews every prescription request,
                  explains dosage instructions and flags interactions. This concept site shows how that review
                  workflow can be tracked end to end.
                </p>
                <div className="mn-care-points">
                  <div><strong>Review</strong><span>Every ℞ request enters a queue before packing.</span></div>
                  <div><strong>Record</strong><span>Each review, sale and stock change is audited.</span></div>
                  <div><strong>Reach</strong><span>Delivery across Bandra, Khar and Santacruz.</span></div>
                </div>
                <button type="button" className="mn-btn mn-btn--dark" onClick={() => setRxOpen(true)}>
                  Request a prescription review
                </button>
              </div>
            </div>
          </section>

          <section className="mn-strip" id="mn-rx">
            <div className="mn-shell mn-strip-grid">
              <div>
                <span className="mn-strip-kicker">Prescription workflow</span>
                <h2>Send a request. <em>We review it.</em></h2>
                <p>
                  This demo does not accept real prescription documents. Select “request a review” and the
                  request appears in the pharmacy dashboard with a pending status.
                </p>
              </div>
              <div className="mn-strip-card">
                <span className="mn-rx-chip">℞ Demo only</span>
                <h3>How it works</h3>
                <ol>
                  <li>Customer describes the prescription request.</li>
                  <li>Pharmacist reviews it in the demo dashboard.</li>
                  <li>The order is packed only after review.</li>
                </ol>
                <button type="button" className="mn-btn mn-btn--wide" onClick={() => setRxOpen(true)}>
                  Start a review request
                </button>
              </div>
            </div>
          </section>

          <section className="mn-track" id="mn-track">
            <div className="mn-shell mn-track-grid">
              <div>
                <p className="mn-eyebrow mn-eyebrow--dark">Order tracking</p>
                <h2>Where is my order?</h2>
                <p>Enter an order number from this demo session, for example the one shown after checkout.</p>
                <form className="mn-track-form" onSubmit={track}>
                  <label>
                    <span className="sr-only">Order number</span>
                    <input value={trackId} onChange={(event) => setTrackId(event.target.value)} placeholder="NV-20001" />
                  </label>
                  <button type="submit" className="mn-btn mn-btn--dark">Track</button>
                </form>
                {tracked === 'missing' ? (
                  <p className="mn-track-error" role="status">No order with that number in this demo session.</p>
                ) : null}
                {tracked && tracked !== 'missing' ? (
                  <div className="mn-track-result" role="status">
                    <strong>{tracked.id} · {money(tracked.total)}</strong>
                    <ol className="mn-timeline">
                      {(['new', 'packing', 'ready', 'completed'] as const).map((step) => {
                        const order = ['new', 'packing', 'ready', 'completed'];
                        const reached = order.indexOf(tracked.status) >= order.indexOf(step);
                        return (
                          <li key={step} className={reached ? 'is-done' : ''}>
                            <i aria-hidden="true" />
                            {step === 'new' ? 'Order placed' : step === 'packing' ? 'Packing' : step === 'ready' ? 'Ready for pickup' : 'Completed'}
                          </li>
                        );
                      })}
                    </ol>
                    {tracked.status === 'cancelled' ? <p className="mn-track-error">This order was cancelled.</p> : null}
                  </div>
                ) : null}
              </div>
              <div className="mn-track-info">
                <h3>Delivery and pickup</h3>
                <dl>
                  <div><dt>Home delivery</dt><dd>Within 90 minutes, 9am–10pm</dd></div>
                  <div><dt>Pickup</dt><dd>Ready in about 15 minutes</dd></div>
                  <div><dt>Payments</dt><dd>Cash, card or UPI at the counter (demo)</dd></div>
                  <div><dt>Address</dt><dd>14 Carter Road, Bandra West, Mumbai</dd></div>
                </dl>
              </div>
            </div>
          </section>

          <footer className="mn-footer">
            <div className="mn-shell mn-footer-inner">
              <span className="mn-brand mn-brand--footer"><span className="mn-brand-mark" aria-hidden="true">✚</span>Medi<span>Nova</span></span>
              <span>Concept pharmacy demo by Scalekit. No real medicines, sales or prescriptions.</span>
              <button type="button" onClick={() => setView('os')}>Open Pharmacy OS ↗</button>
            </div>
          </footer>
        </>
      ) : (
        view === 'stock' ? <StockDesk medicines={medicines} onReceive={receiveStock}/> : <PharmacyOS
          medicines={medicines}
          orders={orders}
          prescriptions={prescriptions}
          audits={audits}
          onStockDesk={()=>setView('stock')}
          onSale={posSale}
          onAdvance={advance}
          onCancel={cancel}
          onInvoice={(id) => {
            const order = orders.find((item) => item.id === id);
            if (order) setInvoice({ ...order, invoiceNo: order.invoiceNo ?? shortId('INV-2026', 4) });
          }}
          onReviewRx={reviewRx}
        />
      )}

      {cartOpen ? (
        <div className="mn-drawer" role="dialog" aria-modal="true" aria-label="Your bag">
          <button type="button" className="mn-drawer-backdrop" aria-label="Close bag" onClick={() => setCartOpen(false)} />
          <div className="mn-drawer-panel">
            <div className="mn-drawer-head">
              <h3>{checkout ? 'Checkout' : 'Your bag'}</h3>
              <button type="button" className="mn-drawer-close" aria-label="Close bag" onClick={() => setCartOpen(false)}>✕</button>
            </div>
            {!ready ? <p className="mn-empty">Loading your demo session…</p> : null}
            {ready && !checkout ? (
              cartLines.length === 0 ? (
                <div className="mn-drawer-empty">
                  <p>Your bag is empty.</p>
                  <button type="button" className="mn-btn" onClick={() => setCartOpen(false)}>Browse medicines</button>
                </div>
              ) : (
                <>
                  <ul className="mn-bag-list">
                    {cartLines.map(({ medicine, qty, total }) => (
                      <li key={medicine.id}>
                        <span className="mn-bag-icon" aria-hidden="true">{medicine.form.slice(0, 1)}</span>
                        <span>
                          <strong>{medicine.name}</strong>
                          <small>{medicine.pack} · {money(medicine.price)} each</small>
                        </span>
                        <span className="mn-qty">
                          <button type="button" aria-label={`Remove one ${medicine.name}`} onClick={() => changeQty(medicine.id, -1)}>−</button>
                          <b>{qty}</b>
                          <button type="button" aria-label={`Add one ${medicine.name}`} onClick={() => changeQty(medicine.id, 1)}>+</button>
                        </span>
                        <b>{money(total)}</b>
                      </li>
                    ))}
                  </ul>
                  <div className="mn-bag-totals">
                    <span>Subtotal <b>{money(cartSubtotal)}</b></span>
                    <span>GST <b>{money(cartGst)}</b></span>
                    <span className="mn-bag-grand">Total <b>{money(viewCartTotals.total)}</b></span>
                  </div>
                  {hasRx ? (
                    <p className="mn-rx-notice" role="note">
                      ℞ This bag contains a prescription medicine. A pharmacist review would be required before
                      dispatch. This demo records the request and does not dispense it.
                    </p>
                  ) : null}
                  <button type="button" className="mn-btn mn-btn--wide" onClick={() => setCheckout(true)}>
                    Continue to checkout
                  </button>
                  <p className="mn-note">Demo checkout. No payment is taken and no medicine is dispatched.</p>
                </>
              )
            ) : null}
            {ready && checkout ? (
              <form className="mn-checkout-form" onSubmit={placeOrder}>
                <label className="mn-field"><span>Full name</span><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Demo customer" /></label>
                <label className="mn-field"><span>Phone</span><input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="10-digit number" /></label>
                <label className="mn-field"><span>Delivery address</span><textarea required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Flat, street, area" /></label>
                <label className="mn-field">
                  <span>Payment (demo)</span>
                  <select value={form.payment} onChange={(event) => setForm({ ...form, payment: event.target.value })}>
                    <option>Cash on delivery (demo)</option>
                    <option>UPI at pickup (demo)</option>
                    <option>Card at counter (demo)</option>
                  </select>
                </label>
                {hasRx ? (
                  <p className="mn-rx-notice" role="note">
                    ℞ Prescription items in this demo order are marked for review. No medicine is dispatched
                    and no prescription is validated.
                  </p>
                ) : null}
                <div className="mn-bag-totals">
                  <span>Items <b>{cartCount}</b></span>
                  <span>Total <b>{money(viewCartTotals.total)}</b></span>
                </div>
                <button type="submit" className="mn-btn mn-btn--wide">Place demo order</button>
                <button type="button" className="mn-link-btn" onClick={() => setCheckout(false)}>Back to bag</button>
                <p className="mn-note">No real payment, prescription or delivery is involved.</p>
              </form>
            ) : null}
          </div>
        </div>
      ) : null}

      {placed ? (
        <div className="mn-modal" role="dialog" aria-modal="true" aria-label="Order placed">
          <button type="button" className="mn-modal-backdrop" aria-label="Close" onClick={() => setPlaced(null)} />
          <div className="mn-modal-panel mn-placed">
            <span className="mn-success-mark" aria-hidden="true">✓</span>
            <h3>Order {placed.id} placed.</h3>
            <p>
              {placed.lines.reduce((sum, line) => sum + line.qty, 0)} items · {money(placed.total)} · {placed.payment}
            </p>
            <p>
              Open <strong>Pharmacy OS</strong> to see this order, move it through packing, complete the sale and
              generate the invoice. Stock has already been reserved.
            </p>
            <div className="mn-modal-actions">
              <button type="button" className="mn-btn" onClick={() => { setPlaced(null); setView('os'); }}>
                Open Pharmacy OS ↗
              </button>
              <button type="button" className="mn-btn mn-btn--ghost" onClick={() => setPlaced(null)}>Keep shopping</button>
            </div>
            <small>Demo only. No real order was created.</small>
          </div>
        </div>
      ) : null}

      {rxOpen ? (
        <div className="mn-modal" role="dialog" aria-modal="true" aria-label="Prescription review request">
          <button type="button" className="mn-modal-backdrop" aria-label="Close" onClick={() => setRxOpen(false)} />
          <form className="mn-modal-panel" onSubmit={requestReview}>
            <h3>Prescription review request</h3>
            <p className="mn-note">
              Do not enter real medical information. This demo only records a fictional review request; it
              cannot accept documents or issue medicines.
            </p>
            <label className="mn-field"><span>Your name</span><input required value={rxName} onChange={(event) => setRxName(event.target.value)} placeholder="Demo name" /></label>
            <label className="mn-field"><span>What do you need reviewed?</span><textarea required value={rxNote} onChange={(event) => setRxNote(event.target.value)} placeholder="For example: a fictional prescription for 10 tablets." /></label>
            <div className="mn-modal-actions">
              <button type="submit" className="mn-btn">Send demo request</button>
              <button type="button" className="mn-btn mn-btn--ghost" onClick={() => setRxOpen(false)}>Cancel</button>
            </div>
          </form>
        </div>
      ) : null}

      {invoice ? (
        <div className="mn-modal" role="dialog" aria-modal="true" aria-label={`Invoice for ${invoice.id}`}>
          <button type="button" className="mn-modal-backdrop" aria-label="Close invoice" onClick={() => setInvoice(null)} />
          <div className="mn-modal-panel mn-invoice">
            <div className="mn-invoice-print">
              <div className="mn-invoice-head">
                <div>
                  <strong>MediNova Pharmacy</strong>
                  <small>14 Carter Road, Bandra West, Mumbai · GSTIN 27DEMO1234F1Z5</small>
                </div>
                <div>
                  <span>Tax invoice (demo)</span>
                  <b>{invoice.invoiceNo}</b>
                  <small>{orderDateLabel(invoice.createdAt)}</small>
                </div>
              </div>
              <div className="mn-invoice-meta">
                <span>Order <b>{invoice.id}</b></span>
                <span>Customer <b>{invoice.customer}</b></span>
                <span>Payment <b>{invoice.payment}</b></span>
              </div>
              <table className="mn-table">
                <thead><tr><th>Item</th><th>Batch</th><th>Qty</th><th>Rate</th><th>GST</th><th>Amount</th></tr></thead>
                <tbody>
                  {invoice.lines.map((line) => (
                    <tr key={`${line.medicineId}-${line.batch}`}>
                      <td>{line.name}</td>
                      <td>{line.batch}</td>
                      <td>{line.qty}</td>
                      <td>{money(line.price)}</td>
                      <td>{line.taxRate}%</td>
                      <td>{money(line.price * line.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mn-invoice-totals">
                <span>Taxable value <b>{money(invoice.subtotal)}</b></span>
                <span>GST <b>{money(invoice.gst)}</b></span>
                <span className="mn-bag-grand">Total paid <b>{money(invoice.total)}</b></span>
              </div>
              <p className="mn-note">Demo invoice. Not a tax document. No real sale took place.</p>
            </div>
            <div className="mn-modal-actions mn-no-print">
              <button type="button" className="mn-btn" onClick={() => window.print()}>Print / save as PDF</button>
              <button type="button" className="mn-btn mn-btn--ghost" onClick={() => setInvoice(null)}>Close</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
