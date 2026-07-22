import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  fetchAdminProviders,
  approveProviderKyc,
  rejectProviderKyc,
  banAdminUser,
  unbanAdminUser,
  getAuthSnapshot,
} from '../../services/api';
import { useDummyData } from '../../hooks/useDummyData';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { FaUserTie, FaSearch, FaBan, FaCheck, FaTimes, FaUndo } from 'react-icons/fa';
import toast from 'react-hot-toast';

function AdminProvidersPage() {
  const { user: currentUser } = getAuthSnapshot();
  const isAdmin = currentUser?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [providers, setProviders] = useState([]);
  const [kycFilter, setKycFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedProviderId, setExpandedProviderId] = useState(null);
  const [rejectReason, setRejectReason] = useState({});

  // Merge with dummy data
  const mergedProviders = useDummyData(providers, 'providers');

  const loadProviders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminProviders();
      setProviders(Array.isArray(data) ? data : data.data || data.providers || []);
    } catch (err) {
      setError('Failed to load providers data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadProviders();
    }
  }, [isAdmin, loadProviders]);

  const filteredProviders = mergedProviders.filter((provider) => {
    const matchesSearch =
      provider.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.email?.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesKyc = true;
    if (kycFilter === 'verified') matchesKyc = provider.isKycVerified === true;
    if (kycFilter === 'pending') matchesKyc = !provider.isKycVerified && !provider.isBanned;
    if (kycFilter === 'banned') matchesKyc = provider.isBanned === true;

    return matchesSearch && matchesKyc;
  });

  const handleApproveKyc = async (providerId) => {
    try {
      await approveProviderKyc(providerId);
      setProviders((prev) =>
        prev.map((p) => (p._id === providerId ? { ...p, isKycVerified: true } : p))
      );
      setMessage('✓ Provider KYC approved successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to approve provider KYC.');
    }
  };

  const handleRejectKyc = async (providerId) => {
    const reason = rejectReason[providerId] || 'Rejected by administrator';
    try {
      await rejectProviderKyc(providerId, reason);
      setProviders((prev) =>
        prev.map((p) => (p._id === providerId ? { ...p, isKycVerified: false } : p))
      );
      setExpandedProviderId(null);
      setMessage('✓ Provider KYC rejected successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to reject provider KYC.');
    }
  };

  const handleBanProvider = async (providerId, isBanned) => {
    try {
      if (isBanned) {
        await unbanAdminUser(providerId);
      } else {
        await banAdminUser(providerId);
      }
      setProviders((prev) =>
        prev.map((p) => (p._id === providerId ? { ...p, isBanned: !isBanned } : p))
      );
      setMessage(
        `✓ Provider ${isBanned ? 'unbanned' : 'banned'} successfully.`
      );
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(`Failed to ${isBanned ? 'unban' : 'ban'} provider.`);
    }
  };

  if (!isAdmin) return <div className="mt-10 text-center text-lg text-red-600 font-bold">Access Denied</div>;

  if (loading && providers.length === 0) {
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
            <FaUserTie size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Providers Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage providers, approve/reject KYC, and monitor verification status.</p>
          </div>
        </div>

        {/* Message banners */}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm text-blue-400">
            {message}
          </div>
        )}

        {/* Search and Filter Panel */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Search by provider name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition"
          />
          <select
            value={kycFilter}
            onChange={(e) => setKycFilter(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition font-semibold"
          >
            <option value="all">All Providers</option>
            <option value="verified">KYC Verified</option>
            <option value="pending">KYC Pending</option>
            <option value="banned">Banned</option>
          </select>
        </div>

        {/* Providers Cards Grid */}
        {filteredProviders.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center text-gray-400">
            No providers found matching your search.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredProviders.map((provider) => (
              <div
                key={provider._id}
                className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg flex flex-col justify-between hover:border-indigo-500/30 transition duration-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">{provider.name}</h3>
                      <p className="text-sm text-gray-400 mt-0.5">{provider.email}</p>
                      {provider.phone && (
                        <p className="text-xs text-gray-500 mt-1">Phone: {provider.phone}</p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                          provider.isKycVerified
                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                            : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        }`}
                      >
                        KYC: {provider.isKycVerified ? 'Verified' : 'Pending'}
                      </span>
                      {provider.isBanned && (
                        <span className="rounded-full bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                          Banned
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Details and Actions */}
                <div className="mt-4 border-t border-gray-750 pt-4 space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {!provider.isKycVerified && !provider.isBanned && (
                      <>
                        <button
                          onClick={() => handleApproveKyc(provider._id)}
                          className="bg-green-600 hover:bg-green-700 px-3.5 py-2 rounded-lg text-white font-bold text-xs transition flex items-center gap-1.5"
                        >
                          <FaCheck /> Approve KYC
                        </button>
                        <button
                          onClick={() =>
                            setExpandedProviderId(
                              expandedProviderId === provider._id ? null : provider._id
                            )
                          }
                          className="bg-orange-600/10 hover:bg-orange-600 text-orange-400 hover:text-white border border-orange-500/20 px-3.5 py-2 rounded-lg font-bold text-xs transition flex items-center gap-1.5"
                        >
                          <FaTimes /> Reject KYC
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => handleBanProvider(provider._id, provider.isBanned)}
                      className={`px-3.5 py-2 rounded-lg font-bold text-xs border transition flex items-center gap-1.5 ${
                        provider.isBanned
                          ? 'bg-green-600/10 hover:bg-green-600 text-green-400 hover:text-white border-green-500/20'
                          : 'bg-red-600/10 hover:bg-red-650 text-red-400 hover:text-white border border-red-500/20'
                      }`}
                    >
                      {provider.isBanned ? <><FaUndo /> Unban</> : <><FaBan /> Ban Account</>}
                    </button>
                  </div>

                  {/* Reject Reason input drawer */}
                  {expandedProviderId === provider._id && !provider.isKycVerified && (
                    <div className="bg-gray-900/60 p-4 rounded-xl border border-gray-750 space-y-3">
                      <textarea
                        value={rejectReason[provider._id] || ''}
                        onChange={(e) =>
                          setRejectReason((prev) => ({
                            ...prev,
                            [provider._id]: e.target.value,
                          }))
                        }
                        placeholder="Provide details or reasons for rejecting this partner's KYC verification..."
                        className="w-full rounded-lg bg-gray-900 border border-gray-700 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                        rows="2"
                      />
                      <button
                        onClick={() => handleRejectKyc(provider._id)}
                        className="w-full bg-red-600 hover:bg-red-700 py-2 rounded-lg text-white font-bold text-xs transition"
                      >
                        Confirm KYC Rejection
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-xs text-gray-400">
          Total: {filteredProviders.length} provider(s) currently managed.
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminProvidersPage;
