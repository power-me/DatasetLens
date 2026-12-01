import React, { useEffect, useState } from 'react';
import {
  Crown,
  ShoppingCart,
  Check,
  Sparkles,
  Plus,
  Minus,
  Trash2,
  Tag,
  CreditCard,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  Server
} from 'lucide-react';
import {
  BillingCycle,
  CartState,
  CheckoutResponse,
  SampleUser,
  SubscriptionAddon,
  SubscriptionPlan
} from '../../types/backend';
import { apiClient } from '../../utils/apiClient';

interface SubscriptionCartViewProps {
  onNavigateToAdmin: () => void;
  onCartUpdated?: (cart: CartState) => void;
}

export const SubscriptionCartView: React.FC<SubscriptionCartViewProps> = ({
  onNavigateToAdmin,
  onCartUpdated
}) => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [addons, setAddons] = useState<SubscriptionAddon[]>([]);
  const [users, setUsers] = useState<SampleUser[]>([]);
  const [cart, setCart] = useState<CartState | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [checkoutReceipt, setCheckoutReceipt] = useState<CheckoutResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [catalog, cartData, usersList] = await Promise.all([
        apiClient.getCatalog(),
        apiClient.getCart(),
        apiClient.listUsers()
      ]);
      setPlans(catalog.plans);
      setAddons(catalog.addons);
      setCart(cartData);
      setUsers(usersList);
      onCartUpdated?.(cartData);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Unable to connect to the Node.js backend. Start the backend with `npm run server`.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const syncCart = (nextCart: CartState) => {
    setCart(nextCart);
    onCartUpdated?.(nextCart);
  };

  const handleCycleChange = async (billingCycle: BillingCycle) => {
    setIsMutating(true);
    setErrorMessage(null);
    try {
      const nextCart = await apiClient.updateCartConfig({ billingCycle });
      syncCart(nextCart);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update billing cycle.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleUserSwitch = async (userId: string) => {
    setIsMutating(true);
    setErrorMessage(null);
    setCheckoutReceipt(null);
    try {
      const nextCart = await apiClient.updateCartConfig({ userId });
      syncCart(nextCart);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to switch sample user.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleAddItem = async (itemId: string) => {
    setIsMutating(true);
    setErrorMessage(null);
    setCheckoutReceipt(null);
    try {
      const nextCart = await apiClient.addToCart(itemId, 1);
      syncCart(nextCart);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to add item to cart.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleQuantityChange = async (itemId: string, quantity: number) => {
    setIsMutating(true);
    setErrorMessage(null);
    try {
      const nextCart = await apiClient.updateCartItemQuantity(itemId, quantity);
      syncCart(nextCart);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update quantity.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    setIsMutating(true);
    setErrorMessage(null);
    try {
      const nextCart = await apiClient.removeFromCart(itemId);
      syncCart(nextCart);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to remove item.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMutating(true);
    setPromoFeedback(null);
    try {
      const nextCart = await apiClient.applyPromoCode(promoInput);
      syncCart(nextCart);
      if (nextCart.promoCode) {
        setPromoFeedback({
          type: 'success',
          msg: `Applied ${nextCart.promoCode} (${nextCart.discountPct}% off)`
        });
      } else {
        setPromoFeedback({ type: 'success', msg: 'Promo code cleared.' });
      }
    } catch (err: any) {
      setPromoFeedback({
        type: 'error',
        msg: err?.message || 'Invalid promo code.'
      });
    } finally {
      setIsMutating(false);
    }
  };

  const handleCheckout = async () => {
    if (!cart) return;
    setIsMutating(true);
    setErrorMessage(null);
    try {
      const receipt = await apiClient.checkoutCart({
        userId: cart.userId || undefined,
        paymentMethodLabel: 'Dummy Visa •••• 4242'
      });
      setCheckoutReceipt(receipt);
      syncCart(receipt.cart);
      const refreshedUsers = await apiClient.listUsers();
      setUsers(refreshedUsers);
      setPromoInput('');
      setPromoFeedback(null);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Checkout failed.');
    } finally {
      setIsMutating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
        <div className="h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Connecting to Node.js Subscription API...</p>
      </div>
    );
  }

  if (errorMessage && !cart) {
    return (
      <div className="p-8 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-200">Node.js Backend Not Connected</h3>
            <p className="text-xs text-rose-200/80 leading-relaxed">{errorMessage}</p>
            <div className="mt-3 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300">
              npm run server &nbsp;# Starts pure Node.js API on http://localhost:4000
            </div>
          </div>
        </div>
        <button
          onClick={loadData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  const billingCycle = cart?.billingCycle || 'annual';
  const activeUser = cart?.user || null;

  return (
    <div className="space-y-6">
      {/* Top Banner + Active Sample User Switcher */}
      <div className="rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-[#0d1424] border border-purple-500/25 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-semibold">
            <Server className="h-3 w-3 text-emerald-400" />
            <span>Node.js In-Memory Cart API • Dummy Sandbox Checkout</span>
          </div>
          <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-400" />
            Upgrade to DatasetLens Pro
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Test our dummy subscription checkout flow. Select any sample user from the Node.js store, add Pro or add-ons to the cart, apply promo codes (<code className="text-purple-300">PRO20</code>, <code className="text-purple-300">DATALENS50</code>), and simulate an upgrade.
          </p>
        </div>

        {/* User Switcher */}
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5 min-w-[260px]">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-purple-400" />
            Acting Sample User
          </label>
          <select
            value={activeUser?.id || ''}
            disabled={isMutating}
            onChange={(e) => handleUserSwitch(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.plan.toUpperCase()})
              </option>
            ))}
          </select>
          {activeUser && (
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
              <span className="truncate">{activeUser.email}</span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono uppercase text-[10px] border ${
                  activeUser.plan === 'pro'
                    ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                    : activeUser.plan === 'enterprise'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {activeUser.plan}
              </span>
            </div>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Checkout Success Receipt */}
      {checkoutReceipt && (
        <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-emerald-200">
                Dummy Upgrade Complete — Order {checkoutReceipt.order.id}
              </div>
              <p className="text-xs text-emerald-100/80">
                <strong>{checkoutReceipt.updatedUser.name}</strong> has been upgraded to{' '}
                <span className="uppercase font-mono font-bold text-white">
                  {checkoutReceipt.updatedUser.plan}
                </span>{' '}
                (${checkoutReceipt.order.totalAmount.toFixed(2)} simulated charge via{' '}
                {checkoutReceipt.order.paymentMethod}).
              </p>
            </div>
          </div>
          <button
            onClick={onNavigateToAdmin}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition shrink-0"
          >
            <span>Verify in Admin Console</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 Columns: Plans & Add-ons */}
        <div className="xl:col-span-2 space-y-6">
          {/* Billing Cycle Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Choose Your Subscription Tier</h3>
              <p className="text-xs text-slate-400">Switch between monthly or discounted annual billing</p>
            </div>

            <div className="inline-flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              <button
                type="button"
                disabled={isMutating}
                onClick={() => handleCycleChange('monthly')}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  billingCycle === 'monthly'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={() => handleCycleChange('annual')}
                className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                  billingCycle === 'annual'
                    ? 'bg-purple-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>Annual</span>
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                  -18%
                </span>
              </button>
            </div>
          </div>

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => {
              const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
              const isInCart = cart?.items.some((i) => i.id === plan.id);
              const isCurrentUserPlan = activeUser?.plan === plan.tier;
              const isPro = plan.tier === 'pro';

              return (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-5 flex flex-col justify-between border transition ${
                    isPro
                      ? 'bg-gradient-to-b from-purple-950/35 to-slate-900 border-purple-500/50 shadow-xl shadow-purple-950/20'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{plan.name}</span>
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                          isPro
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed min-h-[36px]">
                      {plan.tagline}
                    </p>

                    <div className="flex items-baseline gap-1 pt-1">
                      <span className="text-3xl font-extrabold text-white font-mono">${price}</span>
                      <span className="text-xs text-slate-400">/mo</span>
                      {billingCycle === 'annual' && price > 0 && (
                        <span className="text-[10px] text-slate-500 ml-1">(${price * 12}/yr)</span>
                      )}
                    </div>

                    <ul className="space-y-2 pt-2 border-t border-slate-800/80">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[11px] text-slate-300">
                          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5">
                    {plan.tier === 'free' ? (
                      <div className="w-full py-2 px-3 rounded-xl bg-slate-800/60 text-slate-400 text-xs font-medium text-center border border-slate-800">
                        {isCurrentUserPlan ? 'Active Base Tier' : 'Free Tier'}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleAddItem(plan.id)}
                        className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                          isInCart
                            ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                            : isPro
                            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30'
                            : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                        }`}
                      >
                        {isInCart ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Selected in Cart</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>{isCurrentUserPlan ? 'Renew in Cart' : `Add ${plan.name}`}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add-ons Section */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-bold text-slate-100">Optional ML Power Add-Ons</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {addons.map((addon) => {
                const price = billingCycle === 'annual' ? addon.annualPrice : addon.monthlyPrice;
                return (
                  <div
                    key={addon.id}
                    className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-200">{addon.name}</div>
                      <p className="text-[11px] text-slate-400">{addon.description}</p>
                      <div className="text-xs font-mono text-purple-300 font-semibold">
                        +${price}/mo
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleAddItem(addon.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-purple-600 text-slate-200 hover:text-white text-xs font-medium border border-slate-700 transition shrink-0 flex items-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Dummy Shopping Cart */}
        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-[#0d1424] border border-slate-800 space-y-5 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">Subscription Cart</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-mono">
                {cart?.items.length || 0} item(s)
              </span>
            </div>

            {/* Cart Items */}
            {!cart || cart.items.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <ShoppingCart className="h-8 w-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">Your cart is empty.</p>
                <p className="text-[11px] text-slate-500">Select Pro or an add-on on the left to test checkout.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-100">{item.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          ${item.unitMonthlyPrice}/mo • {billingCycle}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleRemoveItem(item.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {item.type === 'addon' ? (
                        <div className="inline-flex items-center gap-1.5 bg-slate-900 rounded-lg border border-slate-800 p-0.5">
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            className="p-1 rounded text-slate-400 hover:text-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-mono px-1.5 text-slate-200">{item.quantity}</span>
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                            className="p-1 rounded text-slate-400 hover:text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                          Base Plan
                        </span>
                      )}

                      <span className="text-xs font-bold font-mono text-white">
                        ${item.lineTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Tag className="h-3 w-3 text-purple-400" />
                Promo Code (Try PRO20 or DATALENS50)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter promo code..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono uppercase placeholder:normal-case focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p
                  className={`text-[11px] ${
                    promoFeedback.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {promoFeedback.msg}
                </p>
              )}
            </form>

            {/* Price Summary */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal ({billingCycle})</span>
                <span className="font-mono text-slate-200">${(cart?.subtotal || 0).toFixed(2)}</span>
              </div>
              {cart && cart.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo ({cart.promoCode} -{cart.discountPct}%)</span>
                  <span className="font-mono">-${cart.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Simulated Tax</span>
                <span className="font-mono text-slate-300">$0.00</span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline font-bold text-white">
                <span>Total Due</span>
                <span className="text-lg font-mono text-purple-300">
                  ${(cart?.totalAmount || 0).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Dummy Payment Badge + Checkout CTA */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-blue-400" />
                  Dummy Visa •••• 4242
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 text-[10px] font-mono">
                  SANDBOX
                </span>
              </div>

              <button
                type="button"
                disabled={isMutating || !cart || cart.items.length === 0}
                onClick={handleCheckout}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-purple-900/40 transition flex items-center justify-center gap-2"
              >
                <Crown className="h-4 w-4 text-amber-300" />
                <span>Complete Dummy Checkout & Upgrade</span>
              </button>

              <p className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                No real card charged • Stored in Node.js memory only
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
