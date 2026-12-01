import { store } from '../data/store.js';
import { sendJson, parseJsonBody } from '../utils/httpHelpers.js';

export const subscriptionController = {
  listPlans(req, res) {
    const catalog = store.getPlans();
    sendJson(res, 200, { ok: true, data: catalog });
  },

  getCart(req, res) {
    const cartState = store.getCart();
    sendJson(res, 200, { ok: true, data: cartState });
  },

  async updateCartConfig(req, res) {
    try {
      const body = await parseJsonBody(req);
      const cartState = store.setCartConfig(body);
      sendJson(res, 200, { ok: true, data: cartState });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  async addToCart(req, res) {
    try {
      const body = await parseJsonBody(req);
      if (!body.itemId) {
        sendJson(res, 400, { ok: false, error: 'itemId is required.' });
        return;
      }
      const result = store.addToCart(body);
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      sendJson(res, 200, { ok: true, data: result.cart });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  async updateCartItem(req, res, itemId) {
    try {
      const body = await parseJsonBody(req);
      const cartState = store.updateCartItemQuantity(itemId, body.quantity);
      if (!cartState) {
        sendJson(res, 404, { ok: false, error: 'Cart item not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, data: cartState });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  removeFromCart(req, res, itemId) {
    const cartState = store.removeFromCart(itemId);
    sendJson(res, 200, { ok: true, data: cartState });
  },

  async applyPromo(req, res) {
    try {
      const body = await parseJsonBody(req);
      const result = store.applyPromoCode(body.code);
      if (!result.valid) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      sendJson(res, 200, { ok: true, data: result.cart, promo: result.promo || null });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  },

  async checkout(req, res) {
    try {
      const body = await parseJsonBody(req);
      const result = store.checkoutCart(body);
      if (result.error) {
        sendJson(res, 400, { ok: false, error: result.error });
        return;
      }
      sendJson(res, 201, { ok: true, data: result });
    } catch (err) {
      sendJson(res, 400, { ok: false, error: err.message });
    }
  }
};
