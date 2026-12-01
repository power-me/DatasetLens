import {
  AdminOverviewStats,
  BillingCycle,
  CartState,
  CheckoutResponse,
  DummyOrder,
  PlanTier,
  SampleUser,
  SubscriptionAddon,
  SubscriptionPlan,
  UserStatus
} from '../types/backend';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

interface ApiEnvelope<T> {
  ok: boolean;
  data: T;
  error?: string;
  message?: string;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Node.js API server is not reachable (non-JSON response). Start it with `npm run server`.');
  }

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }

  return payload.data;
}

export const apiClient = {
  async checkHealth(): Promise<{ service: string; mode: string; timestamp: string }> {
    const url = `${API_BASE}/api/health`;
    const response = await fetch(url);
    const contentType = response.headers.get('content-type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      throw new Error('Node.js backend unreachable');
    }
    return response.json();
  },

  // Catalog & Cart
  getCatalog(): Promise<{ plans: SubscriptionPlan[]; addons: SubscriptionAddon[] }> {
    return request('/api/plans');
  },

  getCart(): Promise<CartState> {
    return request('/api/cart');
  },

  updateCartConfig(config: { userId?: string; billingCycle?: BillingCycle }): Promise<CartState> {
    return request('/api/cart/config', {
      method: 'PATCH',
      body: JSON.stringify(config)
    });
  },

  addToCart(itemId: string, quantity = 1): Promise<CartState> {
    return request('/api/cart/items', {
      method: 'POST',
      body: JSON.stringify({ itemId, quantity })
    });
  },

  updateCartItemQuantity(itemId: string, quantity: number): Promise<CartState> {
    return request(`/api/cart/items/${encodeURIComponent(itemId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity })
    });
  },

  removeFromCart(itemId: string): Promise<CartState> {
    return request(`/api/cart/items/${encodeURIComponent(itemId)}`, {
      method: 'DELETE'
    });
  },

  applyPromoCode(code: string): Promise<CartState> {
    return request('/api/cart/promo', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  },

  checkoutCart(payload: { userId?: string; paymentMethodLabel?: string }): Promise<CheckoutResponse> {
    return request('/api/cart/checkout', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Admin
  getAdminOverview(): Promise<AdminOverviewStats> {
    return request('/api/admin/overview');
  },

  listUsers(params?: { search?: string; plan?: string; status?: string }): Promise<SampleUser[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.plan && params.plan !== 'all') query.set('plan', params.plan);
    if (params?.status && params.status !== 'all') query.set('status', params.status);
    const qs = query.toString();
    return request(`/api/admin/users${qs ? `?${qs}` : ''}`);
  },

  createUser(payload: {
    name: string;
    email: string;
    role: string;
    plan: PlanTier;
    status: UserStatus;
  }): Promise<SampleUser> {
    return request('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  updateUser(
    userId: string,
    updates: Partial<Pick<SampleUser, 'name' | 'role' | 'plan' | 'status' | 'billingCycle'>>
  ): Promise<SampleUser> {
    return request(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    });
  },

  deleteUser(userId: string): Promise<null> {
    return request(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE'
    });
  },

  listOrders(): Promise<DummyOrder[]> {
    return request('/api/admin/orders');
  }
};
