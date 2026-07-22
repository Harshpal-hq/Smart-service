import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaHome,
  FaCalendarAlt,
  FaUser,
  FaChartLine,
  FaUsers,
  FaToolbox,
  FaShieldAlt,
  FaTimes
} from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';

export const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { user } = useAuth();

  const getMenuItems = () => {
    if (user?.role === 'admin') {
      return [
        { label: 'Dashboard', icon: FaHome, path: '/admin/dashboard' },
        { label: 'Users', icon: FaUsers, path: '/admin/users' },
        { label: 'Services', icon: FaToolbox, path: '/admin/services' },
        { label: 'Bookings', icon: FaCalendarAlt, path: '/admin/bookings' },
        { label: 'Providers', icon: FaUser, path: '/admin/providers' },
        { label: 'Payments', icon: FaChartLine, path: '/admin/payments' },
        { label: 'KYC Reviews', icon: FaShieldAlt, path: '/admin/kyc' },
      ];
    }

    if (user?.role === 'provider') {
      return [
        { label: 'Dashboard', icon: FaHome, path: '/provider/dashboard' },
        { label: 'Bookings', icon: FaCalendarAlt, path: '/provider/bookings' },
        { label: 'Services', icon: FaToolbox, path: '/provider/services' },
        { label: 'Earnings', icon: FaChartLine, path: '/provider/earnings' },
        { label: 'KYC Verification', icon: FaShieldAlt, path: '/provider/kyc' },
      ];
    }

    return [
      { label: 'Dashboard', icon: FaHome, path: '/dashboard' },
      { label: 'My Bookings', icon: FaCalendarAlt, path: '/bookings' },
      { label: 'Profile', icon: FaUser, path: '/profile' },
      { label: 'Services', icon: FaToolbox, path: '/services' },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <div className="hidden md:block h-[calc(100vh-4rem)] sticky top-16 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 border-r border-gray-700 transition-all duration-300 md:w-20 lg:w-64 z-30 flex-shrink-0">
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link key={item.path} to={item.path} className="group relative block">
                <motion.div
                  whileHover={{ x: 4 }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon className="text-lg flex-shrink-0" />
                  <span className="font-medium hidden lg:inline-block truncate">{item.label}</span>
                </motion.div>
                
                {/* Hover label tooltip for Tablet mode */}
                <div className="absolute left-20 top-1/2 -translate-y-1/2 bg-gray-950 border border-gray-755 px-3 py-1.5 rounded-lg text-xs font-semibold text-white opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 shadow-xl z-50 whitespace-nowrap hidden md:block lg:hidden">
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Sidebar Slide-out Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
            />
            
            {/* Drawer Container */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-64 bg-gray-900 border-r border-gray-800 p-6 z-50 flex flex-col text-white shadow-2xl md:hidden"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-gray-800">
                  <span className="font-bold text-lg text-white">Menu Navigation</span>
                  <button onClick={onClose} className="text-gray-400 hover:text-white transition">
                    <FaTimes size={18} />
                  </button>
                </div>

                <nav className="space-y-2">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;

                    return (
                      <Link 
                        key={item.path} 
                        to={item.path}
                        onClick={onClose} // Auto-close drawer on path transition
                        className="block"
                      >
                        <div
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-400 hover:bg-gray-850 hover:text-white'
                          }`}
                        >
                          <Icon className="text-lg flex-shrink-0" />
                          <span className="font-medium">{item.label}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
