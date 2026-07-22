import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  fetchAdminBookings,
  updateBookingStatus,
  updateAdminBooking,
  getAuthSnapshot,
} from '../../services/api';
import { useDummyData } from '../../hooks/useDummyData';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { FaShoppingCart, FaUser, FaTools, FaCalendarAlt, FaCheck, FaTimes, FaCoins, FaChevronDown, FaChevronUp, FaEdit } from 'react-icons/fa';
import toast from 'react-hot-toast';

function AdminBookingsPage() {
  const { user: currentUser } = getAuthSnapshot();
  const isAdmin = currentUser?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedBookingId, setExpandedBookingId] = useState(null);

  // Edit Modal state
  const [editingBooking, setEditingBooking] = useState(null);
  const [editForm, setEditForm] = useState({ totalAmount: '', notes: '' });

  // Merge with dummy data
  const mergedBookings = useDummyData(bookings, 'bookings');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await fetchAdminBookings(params);
      setBookings(Array.isArray(data) ? data : data.data || data.bookings || []);
    } catch (err) {
      setError('Failed to load bookings data.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    if (isAdmin) {
      loadBookings();
    }
  }, [isAdmin, loadBookings]);

  const filteredBookings = mergedBookings.filter((booking) => {
    const matchesSearch =
      booking.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.service?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, status: newStatus } : b))
      );
      setMessage(`✓ Booking status updated to ${newStatus}`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to update booking status.');
    }
  };

  const handleOpenEditModal = (booking) => {
    setEditingBooking(booking);
    setEditForm({
      totalAmount: booking.totalAmount || '',
      notes: booking.notes || '',
    });
  };

  const handleSaveBookingEdit = async (e) => {
    e.preventDefault();
    if (!editingBooking) return;

    try {
      const updated = await updateAdminBooking(editingBooking._id, editForm);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === editingBooking._id
            ? { ...b, totalAmount: Number(editForm.totalAmount), notes: editForm.notes }
            : b
        )
      );
      toast.success('Booking details updated successfully');
      setEditingBooking(null);
    } catch (err) {
      toast.error('Failed to update booking details');
    }
  };

  const getStatusOptions = (currentStatus) => {
    const statuses = ['pending', 'accepted', 'completed', 'cancelled'];
    return statuses.filter((s) => s !== currentStatus);
  };

  if (!isAdmin) return <div className="mt-10 text-center text-lg text-red-600 font-bold">Access Denied</div>;

  if (loading && bookings.length === 0) {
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
            <FaShoppingCart size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Bookings Management</h1>
            <p className="text-gray-400 text-sm mt-1">Track and manage all platform bookings, update statuses, and check assignments.</p>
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
            placeholder="Search by user name or service..."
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
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Bookings List Layout */}
        {filteredBookings.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center text-gray-400">
            No bookings found matching search criteria.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const isExpanded = expandedBookingId === booking._id;
              return (
                <div
                  key={booking._id}
                  onClick={() => setExpandedBookingId(isExpanded ? null : booking._id)}
                  className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg hover:border-indigo-500/30 transition duration-200 cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1.5 flex-1">
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <FaTools className="text-indigo-400 text-sm" /> {booking.service?.title || 'Service Appointment'}
                      </h3>
                      <p className="text-xs text-gray-400 flex items-center gap-1.5">
                        <FaUser className="text-gray-500" /> Client: {booking.user?.name || 'Customer'} ({booking.user?.email || 'N/A'})
                      </p>
                      <p className="text-xs text-gray-400 flex items-center gap-1.5">
                        <FaCoins className="text-gray-500" /> Total Amount: <span className="text-indigo-400 font-bold">₹{booking.totalAmount}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                          booking.status === 'completed'
                            ? 'bg-green-500/10 text-green-400 border-green-500/20'
                            : booking.status === 'accepted'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : booking.status === 'cancelled'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        }`}
                      >
                        {booking.status}
                      </span>
                      {isExpanded ? <FaChevronUp className="text-gray-500" /> : <FaChevronDown className="text-gray-500" />}
                    </div>
                  </div>

                  {/* Expanded details container */}
                  {isExpanded && (
                    <div
                      onClick={(e) => e.stopPropagation()} // prevent toggle on click inside details
                      className="mt-6 pt-6 border-t border-gray-750 space-y-4 cursor-default"
                    >
                      <div className="grid md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <p className="text-gray-500 font-semibold uppercase tracking-wider">Booking ID</p>
                          <p className="text-gray-300 font-mono mt-1">{booking._id}</p>
                        </div>
                        {booking.service?.provider && (
                          <div>
                            <p className="text-gray-500 font-semibold uppercase tracking-wider">Provider ID / Assignment</p>
                            <p className="text-gray-300 font-mono mt-1">{booking.service.provider}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-gray-500 font-semibold uppercase tracking-wider">Appointment Date</p>
                          <p className="text-gray-300 mt-1 flex items-center gap-1.5">
                            <FaCalendarAlt className="text-indigo-400" /> {new Date(booking.bookingDate || booking.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {booking.notes && (
                          <div className="col-span-full">
                            <p className="text-gray-500 font-semibold uppercase tracking-wider">Customer Booking Notes</p>
                            <p className="text-gray-300 mt-1 italic">"{booking.notes}"</p>
                          </div>
                        )}
                      </div>

                      {/* Status & Edit Details controller */}
                      <div className="pt-4 border-t border-gray-750 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-semibold text-gray-400 mb-2.5">Update Assignment Status</p>
                          <div className="flex flex-wrap gap-2">
                            {getStatusOptions(booking.status).map((status) => (
                              <button
                                key={status}
                                onClick={() => handleStatusChange(booking._id, status)}
                                className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition capitalize ${
                                  status === 'completed'
                                    ? 'bg-green-600 hover:bg-green-700 text-white'
                                    : status === 'accepted'
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : status === 'cancelled'
                                    ? 'bg-red-650 hover:bg-red-700 text-white'
                                    : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                                }`}
                              >
                                Set as {status}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => handleOpenEditModal(booking)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-indigo-300 rounded-lg text-xs font-semibold transition self-start sm:self-auto"
                        >
                          <FaEdit /> Edit Booking Details
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="text-xs text-gray-400">
          Total: {filteredBookings.length} booking(s) currently managed.
        </div>
      </div>

      {/* Edit Booking Details Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <FaEdit className="text-indigo-400" /> Edit Booking #{editingBooking._id?.slice(-6)}
            </h3>
            
            <form onSubmit={handleSaveBookingEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Total Amount (₹)</label>
                <input
                  type="number"
                  value={editForm.totalAmount}
                  onChange={(e) => setEditForm({ ...editForm, totalAmount: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">Booking Notes</label>
                <textarea
                  rows={3}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                  placeholder="Enter special instructions or admin notes..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-semibold rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminBookingsPage;
