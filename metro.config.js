// Metro config: proxy /nuance-ad* to the local Nuance ad page server (port 8091)
// so Abd can open it through the existing Expo tunnel. Everything else: default.
const { getDefaultConfig } = require('expo/metro-config');
const http = require('node:http');

const config = getDefaultConfig(__dirname);

config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    if (req.url && req.url.startsWith('/nuance-ad')) {
      const path = req.url.replace(/^\/nuance-ad/, '') || '/';
      const proxy = http.request(
        { host: '127.0.0.1', port: 8091, path, method: req.method, headers: req.headers },
        (upstream) => {
          res.writeHead(upstream.statusCode || 502, upstream.headers);
          upstream.pipe(res);
        }
      );
      proxy.on('error', () => {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
        res.end('Nuance ad server not running');
      });
      req.pipe(proxy);
      return;
    }
    return middleware(req, res, next);
  };
};

module.exports = config;
