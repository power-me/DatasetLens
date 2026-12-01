export type PlanTier = 'free' | 'pro' | 'enterprise';
export type UserStatus = 'active' | 'trial' | 'suspended';
export type BillingCycle = 'monthly' | 'annual';

export interface SampleUser {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: PlanTier;
  status: UserStatus;
  billingCycle: BillingCycle;
  datasetsAnalyzed: number;
  joinedAt: string;
  lastActive: string;
}

export interface SubscriptionPlan {
  id: PlanTier;
  name: string;
  tier: PlanTier;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  badge: string;
  features: string[];
}

export interface SubscriptionAddon {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
}

export interface CartItem {
  id: string;
  name: string;
  type: 'plan' | 'addon';
  quantity: number;
  unitMonthlyPrice: number;
  lineTotal: number;
}

export interface CartState {
  userId: string | null;
  user: SampleUser | null;
  billingCycle: BillingCycle;
  promoCode: string | null;
  promoLabel: string | null;
  discountPct: number;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
}

export interface DummyOrder {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: PlanTier;
  billingCycle: BillingCycle;
  items: CartItem[];
  promoCode: string | null;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod?: string;
  status: string;
  createdAt: string;
}

export interface AdminOverviewStats {
  totalUsers: number;
  freeUsers: number;
  proUsers: number;
  enterpriseUsers: number;
  paidUsers: number;
  conversionRate: number;
  mrr: number;
  totalOrders: number;
  totalDatasetsAnalyzed: number;
  storageMode: string;
  serverStartedAt: string;
}

export interface CheckoutResponse {
  order: DummyOrder;
  updatedUser: SampleUser;
  cart: CartState;
}
