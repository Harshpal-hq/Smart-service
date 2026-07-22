import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaStar, FaMapMarkerAlt, FaShoppingCart } from 'react-icons/fa';
import { formatPrice } from '../../utils/formatCurrency';

export const ServiceCard = ({ service, onBook }) => {
  return (
    <motion.div
      whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(59, 130, 246, 0.2)' }}
      className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative h-48 bg-gray-700 overflow-hidden">
        {service.images?.[0] ? (
          <img
            src={service.images[0]}
            alt={service.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
            <span className="text-white text-2xl">📦</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-white mb-2 line-clamp-2">
          {service.title}
        </h3>

        <p className="text-gray-400 text-sm mb-3 line-clamp-2">
          {service.description}
        </p>

        {/* Category */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-3">
          <span className="bg-gray-700 px-2 py-1 rounded">{service.category}</span>
        </div>

        {/* Rating & Reviews */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center text-yellow-400 gap-1">
            <FaStar size={14} />
            <span className="font-semibold">{service.rating || 0}</span>
          </div>
          <span className="text-gray-400 text-sm">
            ({service.totalReviews || 0} reviews)
          </span>
        </div>

        {/* Price & Button */}
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-blue-400">
            {formatPrice(service.price)}/hr
          </span>
          <button
            onClick={() => onBook && onBook(service)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <FaShoppingCart size={14} />
            Book
          </button>
        </div>
      </div>
    </motion.div>
  );
};
