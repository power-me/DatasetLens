// In-memory data store for DatasetLens Node.js backend (no database connected)

const PLANS = [
  {
    id: 'free',
    name: 'Starter',
    tier: 'free',
    tagline: 'Essential browser-based CSV profiling for quick exploration',
    monthlyPrice: 0,
    annualPrice: 0,
    badge: 'Current Default',
    features: [
      'Up to 50MB local CSV processing',
      'Basic descriptive statistics & histograms',
      'Standard ML preprocessing rules',
      'CSV deduplication & basic export'
    ]
  },
  {
    id: 'pro',
    name: 'DatasetLens Pro',
    tier: 'pro',
    tagline: 'Full-scale feature auditing, outlier rules & Scikit-Learn pipeline export',
    monthlyPrice: 29,
    annualPrice: 24,
    badge: 'Most Popular',
    features: [
      'Unlimited CSV rows & multi-file profiling',
      'Advanced IQR outlier & target imbalance diagnostics',
      'Automated Scikit-Learn Python code generation',
      'Custom imputation & batch cleaning presets',
      'Priority client-side worker execution'
    ]
  },
  {
    id: 'enterprise',
    name: 'Team & Enterprise',
    tier: 'enterprise',
    tagline: 'Collaborative ML data hygiene across data science teams',
    monthlyPrice: 99,
    annualPrice: 79,
    badge: 'Teams',
    features: [
      'Everything in DatasetLens Pro',
      'Up to 10 team seats included',
      'Shared custom ML preprocessing rulebooks',
      'Audit trail logs & compliance export',
      'Dedicated onboarding support'
    ]
  }
];

const ADDONS = [
  {
    id: 'addon-ml-pack',
    name: 'Auto-Feature Engineering Pack',
    description: 'Polynomial & interaction rule hints + encoding script templates',
    monthlyPrice: 12,
    annualPrice: 10
  },
  {
    id: 'addon-extra-seat',
    name: 'Extra Team Seat',
    description: 'Add an additional analyst or ML engineer seat to your workspace',
    monthlyPrice: 15,
    annualPrice: 12
  }
];

const PROMO_CODES = {
  PRO20: { code: 'PRO20', discountPct: 20, label: '20% Off Pro Upgrade' },
  DATALENS50: { code: 'DATALENS50', discountPct: 50, label: '50% Launch Promo' },
  STUDENT30: { code: 'STUDENT30', discountPct: 30, label: '30% Academic Discount' }
};

let users = [
  {
    id: 'usr-101',
    name: 'Alex Rivera',
    email: 'alex.rivera@mlstudio.io',
    role: 'Data Analyst',
    plan: 'free',
    status: 'active',
    billingCycle: 'monthly',
    datasetsAnalyzed: 14,
    joinedAt: '2026-09-12T10:15:00Z',
    lastActive: '2026-12-01T18:40:00Z'
  },
  {
    id: 'usr-102',
    name: 'Priya Nair',
    email: 'priya.nair@quantlabs.ai',
    role: 'ML Engineer',
    plan: 'pro',
    status: 'active',
    billingCycle: 'annual',
    datasetsAnalyzed: 68,
    joinedAt: '2026-07-04T09:00:00Z',
    lastActive: '2026-12-01T21:10:00Z'
  },
  {
    id: 'usr-103',
    name: 'Marcus Vance',
    email: 'mvance@finmetrics.com',
    role: 'Lead Scientist',
    plan: 'enterprise',
    status: 'active',
    billingCycle: 'annual',
    datasetsAnalyzed: 142,
    joinedAt: '2026-05-19T14:22:00Z',
    lastActive: '2026-12-01T20:05:00Z'
  },
  {
    id: 'usr-104',
    name: 'Elena Rostova',
    email: 'elena.r@biohealth.org',
    role: 'Biostatistician',
    plan: 'pro',
    status: 'active',
    billingCycle: 'monthly',
    datasetsAnalyzed: 39,
    joinedAt: '2026-08-27T11:30:00Z',
    lastActive: '2026-11-30T16:55:00Z'
  },
  {
    id: 'usr-105',
    name: 'Devon Brooks',
    email: 'dbrooks@campus.edu',
    role: 'Researcher',
    plan: 'free',
    status: 'trial',
    billingCycle: 'monthly',
    datasetsAnalyzed: 7,
    joinedAt: '2026-11-18T08:45:00Z',
    lastActive: '2026-12-01T12:20:00Z'
  },
  {
    id: 'usr-106',
    name: 'Sora Takahashi',
    email: 'sora@visionops.jp',
    role: 'Data Engineer',
    plan: 'pro',
    status: 'active',
    billingCycle: 'annual',
    datasetsAnalyzed: 53,
    joinedAt: '2026-06-14T05:12:00Z',
    lastActive: '2026-12-01T09:30:00Z'
  },
  {
    id: 'usr-107',
    name: 'Liam O’Connor',
    email: 'liam@retailpulse.co',
    role: 'BI Developer',
    plan: 'free',
    status: 'suspended',
    billingCycle: 'monthly',
    datasetsAnalyzed: 3,
    joinedAt: '2026-10-02T17:05:00Z',
    lastActive: '2026-11-10T14:00:00Z'
  },
  {
    id: 'usr-108',
    name: 'Nadia Hassan',
    email: 'nadia.hassan@cloudscale.dev',
    role: 'AI Architect',
    plan: 'enterprise',
    status: 'active',
    billingCycle: 'monthly',
    datasetsAnalyzed: 91,
    joinedAt: '2026-08-01T13:18:00Z',
    lastActive: '2026-12-01T19:45:00Z'
  }
];

let orders = [
  {
    id: 'ORD-8841',
    userId: 'usr-102',
    userName: 'Priya Nair',
    userEmail: 'priya.nair@quantlabs.ai',
    planId: 'pro',
    billingCycle: 'annual',
    items: [
      { id: 'pro', name: 'DatasetLens Pro', type: 'plan', quantity: 1, unitPrice: 24 }
    ],
    promoCode: 'PRO20',
    subtotal: 288,
    discountAmount: 57.6,
    totalAmount: 230.4,
    status: 'paid_simulated',
    createdAt: '2026-11-28T15:20:00Z'
  },
  {
    id: 'ORD-8842',
    userId: 'usr-103',
    userName: 'Marcus Vance',
    userEmail: 'mvance@finmetrics.com',
    planId: 'enterprise',
    billingCycle: 'annual',
    items: [
      { id: 'enterprise', name: 'Team & Enterprise', type: 'plan', quantity: 1, unitPrice: 79 },
      { id: 'addon-ml-pack', name: 'Auto-Feature Engineering Pack', type: 'addon', quantity: 1, unitPrice: 10 }
    ],
    promoCode: null,
    subtotal: 1068,
    discountAmount: 0,
    totalAmount: 1068,
    status: 'paid_simulated',
    createdAt: '2026-11-29T11:05:00Z'
  }
];

let cart = {
  userId: 'usr-101',
  billingCycle: 'annual', // 'monthly' | 'annual'
  promoCode: null,
  items: [
    {
      id: 'pro',
      name: 'DatasetLens Pro',
      type: 'plan',
      quantity: 1
    }
  ]
};

const SERVER_STARTED_AT = new Date().toISOString();

function getCatalogItem(itemId) {
  const plan = PLANS.find((p) => p.id === itemId);
  if (plan) return { ...plan, itemType: 'plan' };
  const addon = ADDONS.find((a) => a.id === itemId);
  if (addon) return { ...addon, itemType: 'addon' };
  return null;
}

function computeCartState() {
  const multiplier = cart.billingCycle === 'annual' ? 12 : 1;
  const detailedItems = cart.items
    .map((item) => {
      const catalog = getCatalogItem(item.id);
      if (!catalog) return null;
      const unitMonthly = cart.billingCycle === 'annual' ? catalog.annualPrice : catalog.monthlyPrice;
      const lineTotal = unitMonthly * multiplier * item.quantity;
      return {
        id: item.id,
        name: catalog.name,
        type: catalog.itemType,
        quantity: item.quantity,
        unitMonthlyPrice: unitMonthly,
        lineTotal: Number(lineTotal.toFixed(2))
      };
    })
    .filter(Boolean);

  const subtotal = Number(
    detailedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );

  const promo = cart.promoCode ? PROMO_CODES[cart.promoCode] || null : null;
  const discountAmount = promo
    ? Number(((subtotal * promo.discountPct) / 100).toFixed(2))
    : 0;
  const totalAmount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  const targetUser = users.find((u) => u.id === cart.userId) || users[0] || null;

  return {
    userId: targetUser ? targetUser.id : null,
    user: targetUser,
    billingCycle: cart.billingCycle,
    promoCode: promo ? promo.code : null,
    promoLabel: promo ? promo.label : null,
    discountPct: promo ? promo.discountPct : 0,
    items: detailedItems,
    subtotal,
    discountAmount,
    totalAmount
  };
}

export const store = {
  getPlans() {
    return { plans: PLANS, addons: ADDONS };
  },

  getUsers() {
    return [...users];
  },

  getUserById(id) {
    return users.find((u) => u.id === id) || null;
  },

  createUser({ name, email, role = 'Data Analyst', plan = 'free', status = 'active' }) {
    const newUser = {
      id: `usr-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      role: String(role).trim() || 'Data Analyst',
      plan: ['free', 'pro', 'enterprise'].includes(plan) ? plan : 'free',
      status: ['active', 'trial', 'suspended'].includes(status) ? status : 'active',
      billingCycle: 'monthly',
      datasetsAnalyzed: 0,
      joinedAt: new Date().toISOString(),
      lastActive: new Date().toISOString()
    };
    users = [newUser, ...users];
    return newUser;
  },

  updateUser(id, updates) {
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return null;

    const current = users[idx];
    const nextPlan = updates.plan && ['free', 'pro', 'enterprise'].includes(updates.plan)
      ? updates.plan
      : current.plan;
    const nextStatus = updates.status && ['active', 'trial', 'suspended'].includes(updates.status)
      ? updates.status
      : current.status;
    const nextBillingCycle = updates.billingCycle && ['monthly', 'annual'].includes(updates.billingCycle)
      ? updates.billingCycle
      : current.billingCycle;

    users[idx] = {
      ...current,
      name: updates.name ? String(updates.name).trim() : current.name,
      role: updates.role ? String(updates.role).trim() : current.role,
      plan: nextPlan,
      status: nextStatus,
      billingCycle: nextBillingCycle,
      lastActive: new Date().toISOString()
    };

    return users[idx];
  },

  deleteUser(id) {
    const exists = users.some((u) => u.id === id);
    if (!exists) return false;
    users = users.filter((u) => u.id !== id);
    if (cart.userId === id) {
      cart.userId = users[0]?.id || null;
    }
    return true;
  },

  getCart() {
    return computeCartState();
  },

  setCartConfig({ userId, billingCycle }) {
    if (userId && users.some((u) => u.id === userId)) {
      cart.userId = userId;
    }
    if (billingCycle && ['monthly', 'annual'].includes(billingCycle)) {
      cart.billingCycle = billingCycle;
    }
    return computeCartState();
  },

  addToCart({ itemId, quantity = 1 }) {
    const catalog = getCatalogItem(itemId);
    if (!catalog) return { error: 'Invalid plan or add-on ID' };

    if (catalog.itemType === 'plan') {
      // Only one base subscription plan at a time; replace existing plan item
      cart.items = cart.items.filter((i) => getCatalogItem(i.id)?.itemType !== 'plan');
      cart.items.unshift({
        id: catalog.id,
        name: catalog.name,
        type: 'plan',
        quantity: 1
      });
    } else {
      const existing = cart.items.find((i) => i.id === itemId);
      if (existing) {
        existing.quantity = Math.min(20, existing.quantity + Math.max(1, Number(quantity) || 1));
      } else {
        cart.items.push({
          id: catalog.id,
          name: catalog.name,
          type: 'addon',
          quantity: Math.max(1, Number(quantity) || 1)
        });
      }
    }

    return { cart: computeCartState() };
  },

  updateCartItemQuantity(itemId, quantity) {
    const idx = cart.items.findIndex((i) => i.id === itemId);
    if (idx === -1) return null;

    const catalog = getCatalogItem(itemId);
    const parsedQty = Number(quantity);
    if (parsedQty <= 0) {
      cart.items.splice(idx, 1);
    } else if (catalog?.itemType === 'plan') {
      cart.items[idx].quantity = 1;
    } else {
      cart.items[idx].quantity = Math.min(20, parsedQty);
    }
    return computeCartState();
  },

  removeFromCart(itemId) {
    cart.items = cart.items.filter((i) => i.id !== itemId);
    return computeCartState();
  },

  applyPromoCode(code) {
    if (!code || String(code).trim() === '') {
      cart.promoCode = null;
      return { valid: true, cleared: true, cart: computeCartState() };
    }

    const normalized = String(code).trim().toUpperCase();
    const promo = PROMO_CODES[normalized];
    if (!promo) {
      return { valid: false, error: `Promo code "${normalized}" is invalid. Try PRO20, DATALENS50, or STUDENT30.` };
    }
    cart.promoCode = normalized;
    return { valid: true, promo, cart: computeCartState() };
  },

  checkoutCart({ userId, paymentMethodLabel = 'Dummy Visa •••• 4242' } = {}) {
    if (userId && users.some((u) => u.id === userId)) {
      cart.userId = userId;
    }

    const state = computeCartState();
    if (!state.user) {
      return { error: 'No target user found for checkout.' };
    }
    if (state.items.length === 0) {
      return { error: 'Your subscription cart is empty. Add a plan or add-on before checking out.' };
    }

    const selectedPlanItem = state.items.find((i) => i.type === 'plan');
    const upgradedPlan = selectedPlanItem ? selectedPlanItem.id : state.user.plan;

    // Upgrade user in in-memory store
    this.updateUser(state.user.id, {
      plan: upgradedPlan,
      status: 'active',
      billingCycle: state.billingCycle
    });

    const order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: state.user.id,
      userName: state.user.name,
      userEmail: state.user.email,
      planId: upgradedPlan,
      billingCycle: state.billingCycle,
      items: state.items,
      promoCode: state.promoCode,
      subtotal: state.subtotal,
      discountAmount: state.discountAmount,
      totalAmount: state.totalAmount,
      paymentMethod: paymentMethodLabel,
      status: 'paid_simulated',
      createdAt: new Date().toISOString()
    };

    orders = [order, ...orders];
    cart.items = [];
    cart.promoCode = null;

    return {
      order,
      updatedUser: this.getUserById(state.user.id),
      cart: computeCartState()
    };
  },

  getOrders() {
    return [...orders];
  },

  getAdminOverview() {
    const totalUsers = users.length;
    const proUsers = users.filter((u) => u.plan === 'pro').length;
    const enterpriseUsers = users.filter((u) => u.plan === 'enterprise').length;
    const freeUsers = users.filter((u) => u.plan === 'free').length;
    const paidUsers = proUsers + enterpriseUsers;
    const conversionRate = totalUsers > 0 ? Number(((paidUsers / totalUsers) * 100).toFixed(1)) : 0;

    // Calculate simulated MRR based on active/trial paid users
    const mrr = users.reduce((sum, u) => {
      if (u.status === 'suspended' || u.plan === 'free') return sum;
      const plan = PLANS.find((p) => p.id === u.plan);
      if (!plan) return sum;
      const monthlyEquivalent = u.billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
      return sum + monthlyEquivalent;
    }, 0);

    const totalDatasetsAnalyzed = users.reduce((sum, u) => sum + (u.datasetsAnalyzed || 0), 0);

    return {
      totalUsers,
      freeUsers,
      proUsers,
      enterpriseUsers,
      paidUsers,
      conversionRate,
      mrr,
      totalOrders: orders.length,
      totalDatasetsAnalyzed,
      storageMode: 'In-Memory Node.js Store (No Database)',
      serverStartedAt: SERVER_STARTED_AT
    };
  }
};
