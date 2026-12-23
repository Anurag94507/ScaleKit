#!/usr/bin/env node
/**
 * Production start command.
 *
 * Hosting platforms give the port and the interface through environment
 * variables. Next.js needs both as flags, so this wrapper passes them on.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');

const port = process.env.PORT || '3000';
const host = process.env.HOST || '0.0.0.0';

const child = spawn(process.execPath, [nextBin, 'start', '-H', host, '-p', String(port)], {
  stdio: 'inherit',
  env: process.env
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
