import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { BookingCard } from '../../components/cards/BookingCard';
import { bookingService } from '../../services/booking.service';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useDummyData } from '../../hooks/useDummyData';

export const ProviderBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const mergedBookings = useDummyData(bookings, 'bookings');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getProviderBookings();
      const bookingsArray = Array.isArray(response)
        ? response
        : response?.data || response?.bookings || [];
      setBookings(bookingsArray);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (bookingId) => {
    try {
      await bookingService.acceptBooking(bookingId);
      toast.success('Booking accepted successfully');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to accept booking');
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      await bookingService.completeBooking(bookingId);
      toast.success('Booking completed successfully');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to complete booking');
    }
  };

  const handleAction = async (actionType, bookingId) => {
    if (actionType === 'accept') {
      await handleAccept(bookingId);
    } else if (actionType === 'complete') {
      await handleComplete(bookingId);
    } else if (actionType === 'reject') {
      const reason = window.prompt('Please enter rejection reason:');
      if (reason === null) return;
      try {
        await bookingService.cancelBooking(bookingId, reason || 'Rejected by provider');
        toast.success('Booking rejected');
        fetchBookings();
      } catch (error) {
        toast.error('Failed to reject booking');
      }
    }
  };

  const filteredBookings = mergedBookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Manage Bookings</h1>
            <p className="text-gray-400 text-sm mt-1">Accept and manage service appointments requested by users.</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
            {['all', 'pending', 'accepted', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all whitespace-nowrap ${
                  filter === status
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700'
                }`}
              >
                {status.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
            <p className="text-gray-400 text-lg">No {filter !== 'all' ? filter : ''} bookings found</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredBookings.map((booking, idx) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <BookingCard 
                  booking={booking} 
                  role="provider" 
                  onAction={handleAction} 
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
};
