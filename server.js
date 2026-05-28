const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { calculateTax, normalizeStatus, formatCurrency } = require('./src/taxCalculator');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8'
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload, null, 2));
}

function sendText(res, statusCode, text, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(statusCode, { 'Content-Type': contentType });
  res.end(text);
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];

    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleCalculate(req, res) {
  try {
    const bodyText = await readRequestBody(req);
    const body = bodyText ? JSON.parse(bodyText) : {};
    const result = calculateTax({
      income: body.income,
      deductions: body.deductions,
      credits: body.credits,
      status: body.status
    });

    sendJson(res, 200, {
      ...result,
      display: {
        taxableIncome: formatCurrency(result.taxableIncome),
        taxBeforeCredits: formatCurrency(result.taxBeforeCredits),
        taxOwed: formatCurrency(result.taxOwed)
      }
    });
  } catch (error) {
    sendJson(res, 400, { error: error.message });
  }
}

function serveStatic(req, res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendText(res, 404, 'Not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok' });
    return;
  }

  if (pathname === '/api/calculate' && req.method === 'POST') {
    await handleCalculate(req, res);
    return;
  }

  if (pathname === '/api/calculate' && req.method === 'GET') {
    try {
      const result = calculateTax({
        income: url.searchParams.get('income'),
        deductions: url.searchParams.get('deductions'),
        credits: url.searchParams.get('credits'),
        status: url.searchParams.get('status')
      });

      sendJson(res, 200, {
        ...result,
        display: {
          taxableIncome: formatCurrency(result.taxableIncome),
          taxBeforeCredits: formatCurrency(result.taxBeforeCredits),
          taxOwed: formatCurrency(result.taxOwed)
        }
      });
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    serveStatic(req, res, path.join(PUBLIC_DIR, 'index.html'));
    return;
  }

  if (pathname === '/style.css' || pathname === '/styles.css' || pathname === '/app.js') {
    serveStatic(req, res, path.join(PUBLIC_DIR, pathname.slice(1)));
    return;
  }

  const filePath = path.join(PUBLIC_DIR, pathname);
  if (filePath.startsWith(PUBLIC_DIR) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    serveStatic(req, res, filePath);
    return;
  }

  sendText(res, 404, 'Not found');
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Tax Calculator running at http://localhost:${PORT}`);
  });
}

module.exports = { server };
