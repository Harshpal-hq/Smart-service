import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { AnalyticsCard } from '../../components/cards/AnalyticsCard';
import { Loader } from '../../components/loaders/Loader';
import { adminService } from '../../services/admin.service';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FaUsers, FaShoppingCart, FaTools, FaChartLine } from 'react-icons/fa';

export const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      setStats(response.data || response);
    } catch (error) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnalyticsCard
            icon={FaUsers}
            label="Total Users"
            value={stats?.totalUsers || 0}
            change="+12%"
          />
          <AnalyticsCard
            icon={FaTools}
            label="Total Services"
            value={stats?.totalServices || 0}
            change="+8%"
          />
          <AnalyticsCard
            icon={FaShoppingCart}
            label="Total Bookings"
            value={stats?.totalBookings || 0}
            change="+24%"
          />
          <AnalyticsCard
            icon={FaChartLine}
            label="Completed"
            value={stats?.completedBookings || 0}
            change="+15%"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700"
          >
            <h3 className="text-lg font-bold text-white mb-4">Pending Bookings</h3>
            <p className="text-3xl font-bold text-yellow-400">
              {stats?.pendingBookings || 0}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700"
          >
            <h3 className="text-lg font-bold text-white mb-4">Active Providers</h3>
            <p className="text-3xl font-bold text-blue-400">
              {stats?.totalProviders || 0}
            </p>
          </motion.div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
};
