import { store } from '../data/store.js';
import { sendJson, parseJsonBody } from '../utils/httpHelpers.js';

export const adminController = {
  getOverview(req, res) {
    const overview = store.getAdminOverview();
    sendJson(res, 200, { ok: true, data: overview });
  },

  listUsers(req, res) {
    const url = new URL(req.url, 'http://localhost');
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const plan = url.searchParams.get('plan') || 'all';
    const status = url.searchParams.get('status') || 'all';

    let users = store.getUsers();
    if (search) {
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search) ||
          u.role.toLowerCase().includes(search)
      );
    }
    if (plan !== 'all') {
      users = users.filter((u) => u.plan === plan);
    }
    if (status !== 'all') {
      users = users.filter((u) => u.status === status);
    }

    sendJson(res, 200, { ok: true, data: users });
  },

  async createUser(req, res) {
    try {
      const body = await parseJsonBody(req);
      if (!body.name || !body.email) {
        sendJson(res, 400, { ok: false, error: 'Name and email are required.' });
        return;
      }
      const user = store.createUser(body);
      sendJson(res, 201, { ok: true, data: user });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  async updateUser(req, res, userId) {
    try {
      const body = await parseJsonBody(req);
      const updated = store.updateUser(userId, body);
      if (!updated) {
        sendJson(res, 404, { ok: false, error: 'User not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, data: updated });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  deleteUser(req, res, userId) {
    const deleted = store.deleteUser(userId);
    if (!deleted) {
      sendJson(res, 404, { ok: false, error: 'User not found.' });
      return;
    }
    sendJson(res, 200, { ok: true, message: 'Sample user deleted.' });
  },

  listOrders(req, res) {
    const orders = store.getOrders();
    sendJson(res, 200, { ok: true, data: orders });
  }
};
