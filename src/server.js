const http = require('http');
const { URL } = require('url');
const { dispatch } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`
    );
  });

  try {
    const url = new URL(req.url, 'http://localhost');
    await dispatch(req, res, url);
  } catch (err) {
    if (err instanceof HttpError) {
      sendError(res, err.status, err.message, err.details, err.headers);
      return;
    }
    console.error(err);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
