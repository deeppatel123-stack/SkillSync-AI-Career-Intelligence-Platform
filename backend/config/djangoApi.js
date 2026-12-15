const http = require('http');
const https = require('https');

const DJANGO_AI_URL = process.env.DJANGO_AI_URL || 'http://127.0.0.1:8000';
const serviceKey = process.env.DJANGO_SERVICE_KEY;

function djangoRequest(method, path, bodyData) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, DJANGO_AI_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname,
      method,
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    };
    if (serviceKey) options.headers['X-SkillSync-Service-Key'] = serviceKey;

    let bodyString = null;
    if (bodyData) {
      bodyString = JSON.stringify(bodyData);
      options.headers['Content-Length'] = Buffer.byteLength(bodyString);
    }

    const transport = url.protocol === 'https:' ? https : http;
    const req = transport.request(options, (res) => {
      let data = '';
      res.setEncoding('utf8');
      res.on('error', reject);
      res.on('data', (chunk) => {
        data += chunk;
        if (data.length > 1024 * 1024) req.destroy(new Error('AI service response exceeded the size limit'));
      });
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (res.statusCode < 200 || res.statusCode >= 300 || result?.error) {
            return reject(new Error('AI service could not complete the request'));
          }
          resolve(result);
        } catch {
          reject(new Error('AI service returned an invalid response'));
        }
      });
    });

    req.on('error', (error) => reject(new Error(`Django AI service unavailable: ${error.message}`)));
    req.on('timeout', () => { req.destroy(); reject(new Error('Django AI service request timed out')); });

    if (bodyString) req.write(bodyString);
    req.end();
  });
}

const djangoApi = {
  get: (path) => djangoRequest('GET', path),
  post: (path, data) => djangoRequest('POST', path, data),
};

module.exports = djangoApi;
