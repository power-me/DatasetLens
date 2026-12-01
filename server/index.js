import http from 'node:http';
import { routeRequest } from './routes/router.js';
import { sendJson } from './utils/httpHelpers.js';

const PORT = Number(process.env.PORT || 4000);

const server = http.createServer(async (req, res) => {
  try {
    await routeRequest(req, res);
  } catch (err) {
    console.error('[DatasetLens API Error]', err);
    sendJson(res, 500, {
      ok: false,
      error: 'Internal server error'
    });
  }
});

server.listen(PORT, () => {
  console.log(`🚀 DatasetLens Node.js Backend running on http://localhost:${PORT}`);
  console.log(`📦 Storage mode: In-Memory Store (No DB connected)`);
});
