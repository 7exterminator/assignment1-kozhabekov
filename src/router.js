const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  { pattern: '/', methods: { GET: handlers.info } },
  { pattern: '/api/tasks', methods: { GET: handlers.list, POST: handlers.create } },
  {
    pattern: '/api/tasks/:id',
    methods: {
      GET: handlers.getOne,
      PUT: handlers.replace,
      PATCH: handlers.update,
      DELETE: handlers.remove,
    },
  },
];

function matchPattern(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function dispatch(req, res, url) {
  for (const route of routes) {
    const params = matchPattern(route.pattern, url.pathname);
    if (!params) continue;

    const handler = route.methods[req.method];
    if (!handler) {
      const allow = Object.keys(route.methods).join(', ');
      throw new HttpError(405, 'Method not allowed', undefined, { Allow: allow });
    }
    return handler(req, res, { params, searchParams: url.searchParams });
  }
  throw new HttpError(404, 'Route not found');
}

module.exports = { dispatch };
