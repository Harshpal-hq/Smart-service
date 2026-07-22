import React, { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminServices,
  deleteAdminService,
  getAuthSnapshot,
} from '../../services/api';
import { useDummyData } from '../../hooks/useDummyData';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { FaTools, FaTrash, FaSearch, FaDollarSign, FaTag, FaUserTie, FaExclamationTriangle } from 'react-icons/fa';
import toast from 'react-hot-toast';

export function AdminServicesPage() {
  const { user: currentUser } = getAuthSnapshot();
  const isAdmin = currentUser?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Merge with dummy data if needed
  const mergedServices = useDummyData(services, 'services');

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminServices();
      setServices(Array.isArray(data) ? data : data.data || data.services || []);
    } catch (err) {
      setError('Failed to load platform services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadServices();
    }
  }, [isAdmin, loadServices]);

  const categories = ['all', ...new Set(mergedServices.map((s) => s.category).filter(Boolean))];

  const filteredServices = mergedServices.filter((service) => {
    const matchesSearch =
      service.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.provider?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || service.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDeleteService = async (serviceId, serviceTitle) => {
    if (!window.confirm(`Are you sure you want to delete service "${serviceTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await deleteAdminService(serviceId);
      setServices((prev) => prev.filter((s) => s._id !== serviceId));
      toast.success(`Service "${serviceTitle}" removed successfully`);
      setMessage(`✓ Service "${serviceTitle}" deleted`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      toast.error('Failed to delete service');
      setError('Failed to delete service.');
    }
  };

  if (!isAdmin) return <div className="mt-10 text-center text-lg text-red-600 font-bold">Access Denied</div>;

  if (loading && services.length === 0) {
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
            <FaTools size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Services Moderation</h1>
            <p className="text-gray-400 text-sm mt-1">
              Browse, monitor, and manage all active services listed across the Smart Service platform.
            </p>
          </div>
        </div>

        {/* Message Banners */}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            {message}
          </div>
        )}

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-gray-800 p-4 rounded-xl border border-gray-700">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by title, provider or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400 text-sm" />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-gray-400 font-medium">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-2 focus:outline-none capitalize"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="capitalize">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Services Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
            <FaExclamationTriangle className="mx-auto text-gray-500 text-4xl mb-3" />
            <h3 className="text-lg font-bold text-gray-300">No Services Found</h3>
            <p className="text-gray-400 text-sm mt-1">No services match your search and filter criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div
                key={service._id}
                className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden shadow-lg flex flex-col justify-between hover:border-gray-600 transition"
              >
                <div>
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-44 object-cover"
                    />
                  ) : (
                    <div className="w-full h-44 bg-gray-900 flex items-center justify-center text-gray-600">
                      <FaTools size={40} />
                    </div>
                  )}

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize">
                        {service.category || 'General'}
                      </span>
                      <span className="text-lg font-bold text-green-400">
                        ₹{service.price}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white line-clamp-1">{service.title}</h3>
                    <p className="text-gray-400 text-sm line-clamp-2">{service.description}</p>

                    <div className="pt-2 border-t border-gray-700/60 flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center gap-1.5 truncate">
                        <FaUserTie className="text-indigo-400 flex-shrink-0" />
                        <span className="truncate">{service.provider?.name || 'Unassigned Provider'}</span>
                      </span>
                      {service.duration && (
                        <span className="bg-gray-700/50 px-2 py-0.5 rounded text-gray-300">
                          {service.duration} mins
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-900/60 border-t border-gray-700 flex justify-end">
                  <button
                    onClick={() => handleDeleteService(service._id, service.title)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 rounded-lg text-xs font-semibold transition"
                  >
                    <FaTrash size={12} />
                    Remove Service
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default AdminServicesPage;
