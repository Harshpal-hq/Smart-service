import React from 'react';
import { motion } from 'framer-motion';
import { formatDate } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatCurrency';
import { Badge } from '../ui/Badge';
import { FaCalendarAlt, FaWallet, FaCheckCircle, FaTimesCircle, FaStar, FaRupeeSign } from 'react-icons/fa';

export const BookingCard = ({ booking, role = 'user', onAction }) => {
  const isPending = booking.status === 'pending';
  const isAccepted = booking.status === 'accepted';
  const isCompleted = booking.status === 'completed';
  const isCancelled = booking.status === 'cancelled';
  const isRejected = booking.status === 'rejected';

  const isPaid = booking.paymentStatus === 'paid';
  const isPaymentPending = booking.paymentStatus === 'pending';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-all shadow-lg"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full">
            {booking.service?.category || 'Service'}
          </span>
          <h3 className="text-xl font-bold text-white mt-2">
            {booking.service?.title || 'Home Service'}
          </h3>
          <p className="text-gray-400 text-xs mt-1">
            Booking ID: <span className="font-mono text-gray-300">{booking._id}</span>
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {/* Booking Status Badge */}
          <Badge variant={isCompleted ? 'success' : isCancelled || isRejected ? 'danger' : 'warning'}>
            {booking.status?.toUpperCase()}
          </Badge>
          
          {/* Payment Status Badge */}
          <Badge variant={isPaid ? 'success' : 'info'}>
            PAYMENT: {booking.paymentStatus?.toUpperCase()}
          </Badge>
        </div>
      </div>

      <hr className="border-gray-700 my-4" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-sm">
        <div className="flex items-center gap-3">
          <FaCalendarAlt className="text-blue-400 text-lg flex-shrink-0" />
          <div>
            <p className="text-gray-400 text-xs">Date & Time</p>
            <p className="text-white font-semibold mt-0.5">
              {formatDate(booking.bookingDate, 'long')} {booking.timeSlot ? `(${booking.timeSlot})` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <FaWallet className="text-green-400 text-lg flex-shrink-0" />
          <div>
            <p className="text-gray-400 text-xs">Total Amount</p>
            <p className="text-green-400 font-bold mt-0.5 text-base flex items-center">
              <FaRupeeSign className="text-xs" /> {formatPrice(booking.totalAmount)}
            </p>
          </div>
        </div>

        <div>
          <p className="text-gray-400 text-xs">
            {role === 'provider' ? 'Customer Details' : 'Provider Name'}
          </p>
          <p className="text-white font-semibold mt-0.5">
            {role === 'provider' 
              ? `${booking.user?.name || 'N/A'} (${booking.user?.phone || 'N/A'})` 
              : booking.provider?.name || 'Assigned Professional'}
          </p>
        </div>
      </div>

      {booking.notes && (
        <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-700/50 mb-6">
          <p className="text-gray-400 text-xs font-semibold">Special Instructions:</p>
          <p className="text-gray-300 text-sm mt-1">{booking.notes}</p>
        </div>
      )}

      {booking.cancellationReason && (
        <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20 mb-6 text-sm animate-pulse-subtle">
          <p className="text-red-400 text-xs font-semibold">Cancellation Reason:</p>
          <p className="text-red-200 mt-1">{booking.cancellationReason}</p>
        </div>
      )}

      {onAction && (
        <div className="flex flex-wrap gap-3 pt-2">
          {/* Provider Specific Controls */}
          {role === 'provider' && (
            <>
              {isPending && (
                <>
                  <button
                    onClick={() => onAction('accept', booking._id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2.5 rounded-lg transition shadow-md shadow-green-900/20"
                  >
                    Accept Job
                  </button>
                  <button
                    onClick={() => onAction('reject', booking._id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 rounded-lg transition shadow-md shadow-red-900/20"
                  >
                    Reject Job
                  </button>
                </>
              )}
              {isAccepted && (
                <button
                  onClick={() => onAction('complete', booking._id)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-lg transition shadow-md shadow-blue-900/20"
                >
                  Mark as Completed
                </button>
              )}
            </>
          )}

          {/* User Specific Controls */}
          {role === 'user' && (
            <>
              {(isPending || isAccepted) && (
                <button
                  onClick={() => onAction('cancel', booking._id)}
                  className="flex-1 border border-red-500/50 text-red-400 hover:bg-red-500/10 font-semibold px-4 py-2.5 rounded-lg transition"
                >
                  Cancel Booking
                </button>
              )}
              {isAccepted && isPaymentPending && (
                <button
                  onClick={() => onAction('pay', booking)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold px-4 py-2.5 rounded-lg transition shadow-md shadow-green-900/20"
                >
                  Pay Now
                </button>
              )}
              {isCompleted && (
                <button
                  onClick={() => onAction('review', booking)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-lg transition flex items-center justify-center gap-2 shadow-md shadow-blue-900/20"
                >
                  <FaStar className="text-sm" /> Write Review
                </button>
              )}
            </>
          )}
        </div>
      )}
    </motion.div>
  );
};
