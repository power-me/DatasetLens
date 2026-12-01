import React, { useEffect, useState } from 'react';
import {
  Shield,
  Users,
  Crown,
  DollarSign,
  Receipt,
  Search,
  UserPlus,
  Trash2,
  RefreshCw,
  Server,
  AlertCircle,
  CheckCircle2,
  X
} from 'lucide-react';
import {
  AdminOverviewStats,
  DummyOrder,
  PlanTier,
  SampleUser,
  UserStatus
} from '../../types/backend';
import { apiClient } from '../../utils/apiClient';

interface AdminDashboardViewProps {
  onNavigateToSubscription: () => void;
  onUsersCountChanged?: (count: number) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigateToSubscription,
  onUsersCountChanged
}) => {
  const [overview, setOverview] = useState<AdminOverviewStats | null>(null);
  const [users, setUsers] = useState<SampleUser[]>([]);
  const [orders, setOrders] = useState<DummyOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState<'all' | PlanTier>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    role: 'Data Scientist',
    plan: 'free' as PlanTier,
    status: 'active' as UserStatus
  });

  const loadAdminData = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [overviewData, usersData, ordersData] = await Promise.all([
        apiClient.getAdminOverview(),
        apiClient.listUsers(),
        apiClient.listOrders()
      ]);
      setOverview(overviewData);
      setUsers(usersData);
      setOrders(ordersData);
      onUsersCountChanged?.(usersData.length);
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Unable to reach Node.js Admin API. Start the backend using `npm run server`.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handlePlanChange = async (userId: string, plan: PlanTier) => {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await apiClient.updateUser(userId, { plan });
      await loadAdminData();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update user plan.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleStatusChange = async (userId: string, status: UserStatus) => {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await apiClient.updateUser(userId, { status });
      await loadAdminData();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update user status.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await apiClient.deleteUser(userId);
      await loadAdminData();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete user.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    setIsBusy(true);
    setErrorMessage(null);
    try {
      await apiClient.createUser(newUserForm);
      setNewUserForm({
        name: '',
        email: '',
        role: 'Data Scientist',
        plan: 'free',
        status: 'active'
      });
      setShowAddForm(false);
      await loadAdminData();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to create sample user.');
    } finally {
      setIsBusy(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !searchTerm.trim() ||
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = planFilter === 'all' || u.plan === planFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesPlan && matchesStatus;
  });

  if (isLoading && !overview) {
    return (
      <div className="p-12 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
        <div className="h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading Admin Console from Node.js backend...</p>
      </div>
    );
  }

  if (errorMessage && !overview) {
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
          onClick={loadAdminData}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Architecture & Backend Status Header */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-[#10182b] to-purple-950/30 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
              <Server className="h-3 w-3" />
              Node.js API Connected
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {overview?.storageMode}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 pt-1">
            <Shield className="h-5 w-5 text-purple-400" />
            Admin Console — Sample Users & Subscription Ledger
          </h2>
          <p className="text-xs text-slate-400">
            Manage sample accounts, inspect dummy Pro upgrades processed via the Subscription Cart, and monitor simulated SaaS KPIs.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onNavigateToSubscription}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 border border-purple-500/40 text-xs font-semibold transition"
          >
            <Crown className="h-3.5 w-3.5 text-amber-400" />
            <span>Open Cart Page</span>
          </button>

          <button
            onClick={loadAdminData}
            disabled={isBusy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* SaaS KPI Grid */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Sample Users</span>
              <Users className="h-4 w-4 text-blue-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{overview.totalUsers}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              {overview.freeUsers} Free • {overview.proUsers} Pro • {overview.enterpriseUsers} Ent
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Paid Subscribers</span>
              <Crown className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{overview.paidUsers}</div>
            <div className="text-[11px] text-emerald-400 mt-1 font-mono">
              {overview.conversionRate}% conversion rate
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Simulated MRR</span>
              <DollarSign className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">${overview.mrr}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Monthly recurring (in-memory)
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-semibold uppercase tracking-wider">Cart Orders</span>
              <Receipt className="h-4 w-4 text-purple-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{overview.totalOrders}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              {overview.totalDatasetsAnalyzed} datasets analyzed total
            </div>
          </div>
        </div>
      )}

      {/* Sample Users Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Sample User Directory</h3>
            <p className="text-xs text-slate-400">
              Update user plans or statuses directly in Node.js memory
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as 'all' | PlanTier)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Plans</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | UserStatus)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="suspended">Suspended</option>
            </select>

            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold transition"
            >
              {showAddForm ? <X className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
              <span>{showAddForm ? 'Cancel' : 'Add User'}</span>
            </button>
          </div>
        </div>

        {/* Add Sample User Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateUser}
            className="p-4 bg-slate-950/70 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                placeholder="Jane Doe"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Email</label>
              <input
                type="email"
                required
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                placeholder="jane@company.ai"
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Role</label>
              <input
                type="text"
                value={newUserForm.role}
                onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Plan</label>
              <select
                value={newUserForm.plan}
                onChange={(e) => setNewUserForm({ ...newUserForm, plan: e.target.value as PlanTier })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] uppercase text-slate-400 font-semibold block mb-1">Status</label>
              <select
                value={newUserForm.status}
                onChange={(e) => setNewUserForm({ ...newUserForm, status: e.target.value as UserStatus })}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="active">Active</option>
                <option value="trial">Trial</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={isBusy}
              className="py-1.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
            >
              Save Sample User
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase text-slate-400 font-semibold">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Plan Tier</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Datasets</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No sample users match your current filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-100">{user.name}</div>
                      <div className="text-[11px] font-mono text-slate-400">{user.email}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{user.role}</td>
                    <td className="py-3 px-4">
                      <select
                        value={user.plan}
                        disabled={isBusy}
                        onChange={(e) => handlePlanChange(user.id, e.target.value as PlanTier)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono uppercase border bg-slate-900 focus:outline-none ${
                          user.plan === 'pro'
                            ? 'text-purple-300 border-purple-500/40'
                            : user.plan === 'enterprise'
                            ? 'text-amber-300 border-amber-500/40'
                            : 'text-slate-300 border-slate-700'
                        }`}
                      >
                        <option value="free">free</option>
                        <option value="pro">pro</option>
                        <option value="enterprise">enterprise</option>
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={user.status}
                        disabled={isBusy}
                        onChange={(e) => handleStatusChange(user.id, e.target.value as UserStatus)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono border bg-slate-900 focus:outline-none ${
                          user.status === 'active'
                            ? 'text-emerald-300 border-emerald-500/30'
                            : user.status === 'trial'
                            ? 'text-blue-300 border-blue-500/30'
                            : 'text-rose-300 border-rose-500/30'
                        }`}
                      >
                        <option value="active">active</option>
                        <option value="trial">trial</option>
                        <option value="suspended">suspended</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-300">
                      {user.datasetsAnalyzed}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={isBusy}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title={`Delete ${user.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dummy Subscription Orders Ledger */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Receipt className="h-4 w-4 text-purple-400" />
              Recent Dummy Subscription Orders
            </h3>
            <p className="text-xs text-slate-400">
              Simulated checkout transactions recorded in Node.js memory
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{orders.length} order(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase text-slate-400 font-semibold">
              <tr>
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items Purchased</th>
                <th className="py-3 px-4">Cycle</th>
                <th className="py-3 px-4">Promo</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 text-purple-300 font-semibold">{order.id}</td>
                  <td className="py-3 px-4 font-sans">
                    <div className="font-semibold text-slate-200">{order.userName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{order.userEmail}</div>
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-300">
                    {order.items.map((i) => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')}
                  </td>
                  <td className="py-3 px-4 capitalize text-slate-300">{order.billingCycle}</td>
                  <td className="py-3 px-4">
                    {order.promoCode ? (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px]">
                        {order.promoCode}
                      </span>
                    ) : (
                      <span className="text-slate-600">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-white">
                    ${order.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px]">
                      <CheckCircle2 className="h-3 w-3" />
                      paid_sim
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
