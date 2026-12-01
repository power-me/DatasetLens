import { adminController } from '../controllers/adminController.js';
import { subscriptionController } from '../controllers/subscriptionController.js';
import { sendJson, setCorsHeaders } from '../utils/httpHelpers.js';

export async function routeRequest(req, res) {
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.writeHead(204);
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url, 'http://localhost');
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';
  const method = req.method;

  // Health check
  if (method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      service: 'DatasetLens Node.js Backend',
      mode: 'in-memory',
      timestamp: new Date().toISOString()
    });
    return;
  }

  // Subscription & Cart routes
  if (method === 'GET' && pathname === '/api/plans') {
    subscriptionController.listPlans(req, res);
    return;
  }

  if (method === 'GET' && pathname === '/api/cart') {
    subscriptionController.getCart(req, res);
    return;
  }

  if (method === 'PATCH' && pathname === '/api/cart/config') {
    await subscriptionController.updateCartConfig(req, res);
    return;
  }

  if (method === 'POST' && pathname === '/api/cart/items') {
    await subscriptionController.addToCart(req, res);
    return;
  }

  if (pathname.startsWith('/api/cart/items/')) {
    const itemId = decodeURIComponent(pathname.slice('/api/cart/items/'.length));
    if (method === 'PATCH') {
      await subscriptionController.updateCartItem(req, res, itemId);
      return;
    }
    if (method === 'DELETE') {
      subscriptionController.removeFromCart(req, res, itemId);
      return;
    }
  }

  if (method === 'POST' && pathname === '/api/cart/promo') {
    await subscriptionController.applyPromo(req, res);
    return;
  }

  if (method === 'POST' && pathname === '/api/cart/checkout') {
    await subscriptionController.checkout(req, res);
    return;
  }

  // Admin routes
  if (method === 'GET' && pathname === '/api/admin/overview') {
    adminController.getOverview(req, res);
    return;
  }

  if (method === 'GET' && pathname === '/api/admin/users') {
    adminController.listUsers(req, res);
    return;
  }

  if (method === 'POST' && pathname === '/api/admin/users') {
    await adminController.createUser(req, res);
    return;
  }

  if (pathname.startsWith('/api/admin/users/')) {
    const userId = decodeURIComponent(pathname.slice('/api/admin/users/'.length));
    if (method === 'PATCH') {
      await adminController.updateUser(req, res, userId);
      return;
    }
    if (method === 'DELETE') {
      adminController.deleteUser(req, res, userId);
      return;
    }
  }

  if (method === 'GET' && pathname === '/api/admin/orders') {
    adminController.listOrders(req, res);
    return;
  }

  sendJson(res, 404, {
    ok: false,
    error: `Route ${method} ${pathname} not found`
  });
}
