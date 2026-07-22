import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  fetchAdminPayments,
  getAuthSnapshot,
} from '../../services/api';
import { useDummyData } from '../../hooks/useDummyData';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { FaCoins, FaWallet, FaCheckCircle, FaExclamationCircle, FaUndo } from 'react-icons/fa';

function AdminPaymentsPage() {
  const { user: currentUser } = getAuthSnapshot();
  const isAdmin = currentUser?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Merge with dummy data
  const mergedPayments = useDummyData(payments, 'payments');

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (methodFilter !== 'all') params.method = methodFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await fetchAdminPayments(params);
      setPayments(Array.isArray(data) ? data : data.data || data.payments || []);
    } catch (err) {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, methodFilter, searchTerm]);

  useEffect(() => {
    if (isAdmin) {
      loadPayments();
    }
  }, [isAdmin, loadPayments]);

  const filteredPayments = mergedPayments.filter((payment) => {
    const matchesSearch =
      payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment._id?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || payment.method === methodFilter;

    return matchesSearch && matchesStatus && matchesMethod;
  });

  const stats = {
    total: mergedPayments.reduce((sum, p) => sum + (p.amount || 0), 0),
    paid: mergedPayments.filter((p) => p.status === 'paid' || p.status === 'completed').length,
    pending: mergedPayments.filter((p) => p.status === 'pending').length,
    failed: mergedPayments.filter((p) => p.status === 'failed').length,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'failed':
        return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'refunded':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getMethodColor = (method) => {
    switch (method) {
      case 'card':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'upi':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'netbanking':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'wallet':
        return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
      default:
        return 'bg-gray-500/10 text-gray-455 border-gray-500/20';
    }
  };

  if (!isAdmin) return <div className="mt-10 text-center text-lg text-red-600 font-bold">Access Denied</div>;

  if (loading && payments.length === 0) {
    return (
      <DashboardLayout>
        <Loader fullScreen />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white pb-10">
        
        {/* Header Title Card */}
        <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg flex items-center gap-4">
          <div className="p-4 bg-indigo-500/10 rounded-xl text-indigo-400">
            <FaCoins size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Payments & Transactions</h1>
            <p className="text-gray-400 text-sm mt-1">Monitor all platform payment transactions, revenues, and processing methods.</p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 shadow flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl"><FaWallet size={24} /></div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Revenue</p>
              <p className="mt-1 text-2xl font-bold text-white">₹{stats.total.toLocaleString()}</p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 shadow flex items-center gap-4">
            <div className="p-3 bg-green-500/10 text-green-400 rounded-xl"><FaCheckCircle size={24} /></div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Paid / Settled</p>
              <p className="mt-1 text-2xl font-bold text-white">{stats.paid}</p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 shadow flex items-center gap-4">
            <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-xl"><FaExclamationCircle size={24} /></div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending</p>
              <p className="mt-1 text-2xl font-bold text-white">{stats.pending}</p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5 shadow flex items-center gap-4">
            <div className="p-3 bg-red-500/10 text-red-400 rounded-xl"><FaUndo size={24} /></div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Failed / Refunded</p>
              <p className="mt-1 text-2xl font-bold text-white">{stats.failed}</p>
            </div>
          </div>
        </div>

        {/* Search and Filter Panel */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Search by transaction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition font-semibold"
          >
            <option value="all">All Methods</option>
            <option value="card">Card</option>
            <option value="upi">UPI</option>
            <option value="netbanking">Net Banking</option>
            <option value="wallet">Wallet</option>
          </select>
        </div>

        {/* Payments Table */}
        {filteredPayments.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center text-gray-400">
            No payments found matching search filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-lg">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-gray-950/60 text-gray-400 border-b border-gray-700">
                <tr>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Transaction ID</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Amount</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Method</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {filteredPayments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-gray-900/30 transition">
                    <td className="p-4 font-mono text-xs text-white">{payment.transactionId || payment._id}</td>
                    <td className="p-4 font-bold text-white">
                      {payment.amount === 0 ? 'Cancelled' : `₹${payment.amount}`}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border capitalize ${getMethodColor(
                          payment.method
                        )}`}
                      >
                        {payment.method}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border capitalize ${getStatusColor(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-400">
                      {new Date(payment.createdAt).toLocaleDateString()} {new Date(payment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="text-xs text-gray-400">
          Total: {filteredPayments.length} transaction(s) currently managed.
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminPaymentsPage;
