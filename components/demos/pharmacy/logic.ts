import { Medicine, OrderLine, PharmacyOrder } from './data';

export function lineTax(line: OrderLine) {
  return Math.round((line.price * line.qty * line.taxRate) / 100);
}

export function totalsFor(lines: OrderLine[], discount = 0) {
  const gross = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const taxable = Math.max(0, gross - discount);
  const ratio = gross > 0 ? taxable / gross : 0;
  const gst = lines.reduce((sum, line) => sum + Math.round(lineTax(line) * ratio), 0);
  return { subtotal: taxable, gst, total: taxable + gst, discount: Math.min(discount, gross) };
}

/** First-expiry-first-out allocation. Returns null when stock is insufficient. */
export function allocateStock(medicines: Medicine[], lines: OrderLine[]) {
  const next = medicines.map((medicine) => ({ ...medicine, batches: medicine.batches.map((batch) => ({ ...batch })) }));
  for (const line of lines) {
    const medicine = next.find((item) => item.id === line.medicineId);
    if (!medicine) return { error: `${line.name} is not in the catalogue.` };
    const available = medicine.batches.reduce((sum, batch) => sum + batch.qty, 0);
    if (available < line.qty) return { error: `Only ${available} units of ${line.name} are in stock.` };
    let remaining = line.qty;
    const ordered = [...medicine.batches].sort((a, b) => a.expiry.localeCompare(b.expiry));
    for (const batch of ordered) {
      if (remaining <= 0) break;
      const take = Math.min(batch.qty, remaining);
      batch.qty -= take;
      remaining -= take;
    }
  }
  return { medicines: next };
}

export function nextOrderId(orders: PharmacyOrder[]) {
  const highest = orders.reduce((max, order) => {
    const numeric = Number(order.id.replace(/\D/g, ''));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 20000);
  return `NV-${highest + 1}`;
}

export function orderDateLabel(iso: string) {
  const date = new Date(iso);
  return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export function orderGst(lines: OrderLine[]) {
  return lines.reduce((sum, line) => sum + lineTax(line), 0);
}
