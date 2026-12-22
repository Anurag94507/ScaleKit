import crypto from 'node:crypto';

export function getClientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown';
  return request.headers.get('x-real-ip') || 'unknown';
}

export function hashRateKey(value: string) {
  return crypto
    .createHash('sha256')
    .update(`${value}:${process.env.RATE_LIMIT_SALT || 'scalekit-local'}`)
    .digest('hex');
}

export function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function cleanMultiline(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, max);
}
