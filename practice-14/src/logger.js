export function log(level, event, fields = {}) {
  process.stdout.write(JSON.stringify({
    timestamp: new Date().toISOString(), level, event, ...fields,
  }) + '\n');
}

export function logRequest(req, res, path) {
  const started = process.hrtime.bigint();
  res.once('finish', () => log('info', 'http_request', {
    method: req.method,
    path,
    status: res.statusCode,
    durationMs: Number(process.hrtime.bigint() - started) / 1e6,
  }));
}
