import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { BookingCard } from '../../components/cards/BookingCard';
import { Loader } from '../../components/loaders/Loader';
import { bookingService } from '../../services/booking.service';
import { paymentService } from '../../services/payment.service';
import { reviewService } from '../../services/review.service';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaStar, FaInfoCircle, FaShieldAlt } from 'react-icons/fa';
import { useDummyData } from '../../hooks/useDummyData';

const DUMMY_BOOKINGS = [
  {
    _id: '6674a1b1c9d7e2f5a3b4c5d6',
    service: {
      _id: '6674a0b1c9d7e2f5a3b4c5a1',
      title: 'Home Cleaning Service',
      category: 'Cleaning',
    },
    provider: {
      _id: '6674a0b1c9d7e2f5a3b4c5a2',
      name: 'John Services',
      email: 'john@example.com',
    },
    bookingDate: new Date('2026-05-28T10:00:00'),
    totalAmount: 499,
    status: 'pending',
    paymentStatus: 'pending',
    notes: 'Please bring your own cleaning supplies',
  },
  {
    _id: '6674a1b1c9d7e2f5a3b4c5d7',
    service: {
      _id: '6674a0b1c9d7e2f5a3b4c5a3',
      title: 'Plumbing Repair',
      category: 'Plumbing',
    },
    provider: {
      _id: '6674a0b1c9d7e2f5a3b4c5a4',
      name: 'Mike Plumbing',
      email: 'mike@example.com',
    },
    bookingDate: new Date('2026-05-20T14:30:00'),
    totalAmount: 799,
    status: 'accepted',
    paymentStatus: 'pending',
    notes: 'Fix leaking kitchen sink',
  },
  {
    _id: '6674a1b1c9d7e2f5a3b4c5d8',
    service: {
      _id: '6674a0b1c9d7e2f5a3b4c5a5',
      title: 'Electrical Installation',
      category: 'Electrical',
    },
    provider: {
      _id: '6674a0b1c9d7e2f5a3b4c5a6',
      name: 'Alex Electrical',
      email: 'alex@example.com',
    },
    bookingDate: new Date('2026-05-15T11:00:00'),
    totalAmount: 1299,
    status: 'completed',
    paymentStatus: 'paid',
    notes: 'Install ceiling fan in bedroom',
  },
];

export const UserBookingsPage = () => {
  const [bookings, setBookings] = useState(DUMMY_BOOKINGS);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal states
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getMyBookings();
      const bookingsArray = Array.isArray(response)
        ? response
        : response?.data || response?.bookings || DUMMY_BOOKINGS;
      setBookings(bookingsArray);
    } catch (error) {
      setBookings(DUMMY_BOOKINGS);
      toast.error('Using demo data - Backend offline');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType, booking) => {
    if (typeof booking === 'string') {
      const found = bookings.find((b) => b._id === booking);
      if (found) booking = found;
    }
    setSelectedBooking(booking);

    if (actionType === 'cancel') {
      setCancelReason('');
      setIsCancelModalOpen(true);
    } else if (actionType === 'pay') {
      setIsPayModalOpen(true);
    } else if (actionType === 'review') {
      setReviewRating(5);
      setReviewComment('');
      setIsReviewModalOpen(true);
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      await bookingService.cancelBooking(selectedBooking._id, cancelReason);
      toast.success('Booking cancelled successfully');
      setIsCancelModalOpen(false);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancellation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePaymentSubmit = async () => {
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      // 1. Initiate payment in database
      const initResponse = await paymentService.createPayment(selectedBooking._id, 'card');
      const paymentRecord = initResponse.data || initResponse;
      
      const orderId = paymentRecord.razorpayOrderId;
      const paymentId = `pay_${paymentRecord._id}`;

      // 2. Trigger signature bypass process to confirm success and write state updates
      await paymentService.processPayment({
        paymentId,
        orderId,
        signature: 'mock_signature'
      });

      toast.success('Payment completed successfully!');
      setIsPayModalOpen(false);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment processing failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    setActionLoading(true);
    try {
      await reviewService.addReview({
        serviceId: selectedBooking.service?._id,
        bookingId: selectedBooking._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success('Review submitted successfully');
      setIsReviewModalOpen(false);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setActionLoading(false);
    }
  };

  const mergedBookings = useDummyData(bookings, 'bookings');

  const filteredBookings = filterStatus === 'all' 
    ? mergedBookings 
    : mergedBookings.filter(b => b.status === filterStatus);

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">My Bookings</h1>
            <p className="text-gray-400 text-sm mt-1">Manage and track your home service appointments.</p>
          </div>
          
          {/* Status Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
            {['all', 'pending', 'accepted', 'completed', 'cancelled'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all whitespace-nowrap text-sm ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white border border-gray-700'
                }`}
              >
                {status.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
            <p className="text-gray-400 text-lg">No {filterStatus !== 'all' ? filterStatus : ''} bookings found.</p>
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
                <BookingCard booking={booking} role="user" onAction={handleAction} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Cancel Booking Modal */}
      <AnimatePresence>
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative"
            >
              <button 
                onClick={() => setIsCancelModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <h2 className="text-xl font-bold text-white mb-2">Cancel Service Booking</h2>
              <p className="text-gray-400 text-sm mb-4">
                Please provide a reason for cancelling your booking for{' '}
                <span className="text-white font-semibold">{selectedBooking?.service?.title}</span>.
              </p>

              <form onSubmit={handleCancelSubmit} className="space-y-4">
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Tell us why you need to cancel..."
                  required
                  rows={4}
                  className="w-full rounded-lg bg-gray-900 border border-gray-700 p-3 text-white placeholder-gray-500 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 text-sm"
                />
                
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsCancelModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition font-semibold text-sm"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition font-semibold text-sm disabled:opacity-50"
                  >
                    {actionLoading ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Review Modal */}
      <AnimatePresence>
        {isReviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative"
            >
              <button 
                onClick={() => setIsReviewModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <h2 className="text-xl font-bold text-white mb-2">Write a Service Review</h2>
              <p className="text-gray-400 text-sm mb-4">
                Share your experience with <span className="text-white font-semibold">{selectedBooking?.service?.title}</span>.
              </p>

              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Rating</label>
                  <div className="flex gap-2 text-2xl">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="transition hover:scale-110"
                      >
                        <FaStar className={star <= reviewRating ? 'text-yellow-400' : 'text-gray-600'} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Comment</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe your experience with this service..."
                    required
                    rows={4}
                    className="w-full rounded-lg bg-gray-900 border border-gray-700 p-3 text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm"
                  />
                </div>

                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition font-semibold text-sm"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition font-semibold text-sm disabled:opacity-50"
                  >
                    {actionLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Pay Modal */}
      <AnimatePresence>
        {isPayModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative text-white"
            >
              <button 
                onClick={() => setIsPayModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <FaShieldAlt className="text-green-400 text-xl" />
                <h2 className="text-xl font-bold">Secure Checkout</h2>
              </div>

              <div className="bg-gray-900/50 border border-gray-700/50 rounded-lg p-4 mb-4 text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Service:</span>
                  <span className="font-semibold">{selectedBooking?.service?.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Booking ID:</span>
                  <span className="font-mono text-xs">{selectedBooking?._id}</span>
                </div>
                <hr className="border-gray-700 my-2" />
                <div className="flex justify-between text-base">
                  <span className="font-semibold">Total Cost:</span>
                  <span className="font-bold text-green-400">₹{selectedBooking?.totalAmount}</span>
                </div>
              </div>

              <div className="flex gap-2 items-start text-xs text-gray-400 mb-6 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                <FaInfoCircle className="text-blue-400 text-sm flex-shrink-0 mt-0.5" />
                <p>
                  This checkout is running in simulator mode. Confirming payment will update the booking status to "accepted" and paymentStatus to "paid".
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-700 transition font-semibold text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePaymentSubmit}
                  disabled={actionLoading}
                  className="px-6 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold transition text-sm disabled:opacity-50 flex items-center gap-2"
                >
                  {actionLoading ? 'Processing...' : `Pay ₹${selectedBooking?.totalAmount}`}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};
