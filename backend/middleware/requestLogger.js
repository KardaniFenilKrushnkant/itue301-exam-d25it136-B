function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(
      `[REQUEST] [${timestamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs} ms)`
    );
  });

  next();
}

module.exports = requestLogger;
