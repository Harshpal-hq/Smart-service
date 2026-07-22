import React from 'react';
import { motion } from 'framer-motion';

export const AnalyticsCard = ({ icon: Icon, label, value, change, trend = 'up' }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm mb-2">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {change && (
            <p
              className={`text-sm mt-2 ${
                trend === 'up' ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {trend === 'up' ? '↑' : '↓'} {change}
            </p>
          )}
        </div>
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
          <Icon className="text-2xl text-white" />
        </div>
      </div>
    </motion.div>
  );
};
