/**
 * Development server for Auth.js API routes
 * Runs alongside Vite on port 3001
 *
 * Usage: node --import tsx dev-server.ts
 * Or: pnpm dev:auth-server
 */

import { createServer } from 'http';
import { URL } from 'url';

const port = parseInt(process.env.AUTH_SERVER_PORT || '3001', 10);

const server = createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Content-Type', 'application/json');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url || '', `http://${req.headers.host}`);
  const pathname = url.pathname;

  // Health check
  if (pathname === '/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
    return;
  }

  // Auth routes
  if (pathname.startsWith('/api/auth')) {
    if (pathname === '/api/auth/signin') {
      res.writeHead(401);
      res.end(JSON.stringify({
        message: 'Sign in required',
        providers: ['google', 'credentials']
      }));
      return;
    }

    if (pathname.match(/^\/api\/auth\/signin\/[a-z]+$/)) {
      const provider = pathname.split('/').pop();
      res.writeHead(200);
      res.end(JSON.stringify({
        message: `Sign-in with ${provider}`,
        redirectUrl: `/api/auth/callback/${provider}`
      }));
      return;
    }

    if (pathname.match(/^\/api\/auth\/callback\/[a-z]+$/)) {
      const provider = pathname.split('/').pop();
      const code = url.searchParams.get('code');
      res.writeHead(200);
      res.end(JSON.stringify({
        message: `Callback from ${provider}`,
        code: code
      }));
      return;
    }

    if (pathname === '/api/auth/session') {
      // TODO: Implement real session validation
      res.writeHead(401);
      res.end(JSON.stringify(null));
      return;
    }

    if (pathname === '/api/auth/signout') {
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    if (pathname === '/api/auth/csrf') {
      res.writeHead(200);
      res.end(JSON.stringify({ csrfToken: 'csrf-token' }));
      return;
    }
  }

  // 404
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(port, 'localhost', () => {
  console.log(`🔐 Auth server started on http://localhost:${port}`);
  console.log(`📡 Frontend proxy will forward /api/* requests here`);
});
