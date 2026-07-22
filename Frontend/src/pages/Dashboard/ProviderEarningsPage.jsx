import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { AnalyticsCard } from '../../components/cards/AnalyticsCard';
import { Loader } from '../../components/loaders/Loader';
import { providerService } from '../../services/provider.service';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FaDollarSign, FaCheckCircle, FaCreditCard, FaWallet } from 'react-icons/fa';
import { useDummyData } from '../../hooks/useDummyData';

export const ProviderEarningsPage = () => {
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEarnings();
  }, []);

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      const response = await providerService.getProviderEarnings();
      setEarnings(response.data || response);
    } catch (error) {
      toast.error('Failed to load earnings');
    } finally {
      setLoading(false);
    }
  };

  const bookingsList = earnings?.bookings || [];
  const mergedBookings = useDummyData(bookingsList, 'bookings');
  
  // Calculate combined statistics
  const totalEarnings = mergedBookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const completedCount = mergedBookings.filter(b => b.status === 'completed').length;

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold text-white mb-8">My Earnings</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <AnalyticsCard
            icon={FaWallet}
            label="Total Earnings"
            value={`₹${totalEarnings}`}
            change="+15%"
          />
          <AnalyticsCard
            icon={FaCheckCircle}
            label="Completed Bookings"
            value={completedCount}
            change="+5"
          />
          <AnalyticsCard
            icon={FaCreditCard}
            label="Pending Payouts"
            value={`₹0`}
            change="On Schedule"
          />
          <AnalyticsCard
            icon={FaDollarSign}
            label="Monthly Avg"
            value={`₹${Math.round(totalEarnings / 3) || 0}`}
            change="Last 3 months"
          />
        </div>

        {/* Earnings Breakdown */}
        <div className="grid md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800 rounded-xl border border-gray-700 p-6"
          >
            <h3 className="text-lg font-bold text-white mb-6">Earnings Breakdown</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Total Bookings</span>
                <span className="text-white font-semibold text-lg">
                  {mergedBookings.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Completed</span>
                <span className="text-green-400 font-semibold text-lg">
                  {completedCount}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Pending Completion</span>
                <span className="text-yellow-400 font-semibold text-lg">
                  {mergedBookings.filter(b => b.status === 'pending' || b.status === 'accepted').length}
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl p-6 text-white"
          >
            <h3 className="text-lg font-bold mb-6">Payout Info</h3>
            <div className="space-y-4">
              <div>
                <p className="text-indigo-200 text-sm">Next Payout Date</p>
                <p className="text-xl font-bold mt-1">30th May 2026</p>
              </div>
              <div className="pt-4 border-t border-indigo-400">
                <p className="text-indigo-200 text-sm">Payout Method</p>
                <p className="text-white mt-1">Bank Transfer</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-gray-800 rounded-xl border border-gray-700 p-6"
        >
          <h3 className="text-lg font-bold text-white mb-6">Recent Completed Bookings</h3>
          
          {mergedBookings.length === 0 ? (
            <p className="text-gray-400">No completed bookings yet</p>
          ) : (
            <div className="space-y-3">
              {mergedBookings.slice(0, 5).map((booking) => (
                <div key={booking._id} className="flex justify-between items-center p-4 bg-gray-900 rounded-lg border border-gray-700">
                  <div>
                    <p className="text-white font-semibold">{booking.service?.title || 'Home Service'}</p>
                    <p className="text-gray-400 text-sm">
                      {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : new Date().toLocaleDateString()}
                    </p>
                  </div>
                  <span className="text-green-400 font-bold text-lg">+₹{booking.totalAmount || booking.service?.price || 0}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
};
