function escapeCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text: string;
  if (typeof value === 'boolean') text = value ? 'true' : 'false';
  else if (value instanceof Date) text = value.toISOString();
  else if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  // Prevent CSV formula injection in spreadsheet applications.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(columns: { key: string; label: string }[], rows: Record<string, unknown>[]) {
  const header = columns.map((column) => escapeCell(column.label)).join(',');
  const lines = rows.map((row) =>
    columns
      .map((column) => {
        const value = row[column.key];
        return escapeCell(value === undefined && column.key in row ? '' : value);
      })
      .join(',')
  );
  // BOM helps Excel read UTF-8 (Hindi and currency symbols).
  return `\uFEFF${[header, ...lines].join('\r\n')}\r\n`;
}

export function csvResponse(filename: string, csv: string) {
  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store'
    }
  });
}
