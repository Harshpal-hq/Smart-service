import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { BookingCard } from '../../components/cards/BookingCard';
import { Loader } from '../../components/loaders/Loader';
import { useAuth } from '../../hooks/useAuth';
import { bookingService } from '../../services/booking.service';
import { paymentService } from '../../services/payment.service';
import { reviewService } from '../../services/review.service';
import { notificationService } from '../../services/notification.service';
import { SERVICE_CATEGORIES } from '../../utils/constants';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useDummyData } from '../../hooks/useDummyData';
import { 
  FaCalendarAlt, 
  FaWallet, 
  FaStar, 
  FaTimes, 
  FaShieldAlt, 
  FaInfoCircle, 
  FaArrowRight, 
  FaClock, 
  FaCheckCircle,
  FaToolbox
} from 'react-icons/fa';

export const UserDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Core stats
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal actions
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [bookingsData, paymentsData, notifData] = await Promise.all([
        bookingService.getMyBookings(),
        paymentService.getUserPayments(),
        notificationService.getNotifications({ limit: 5 })
      ]);

      setBookings(Array.isArray(bookingsData) ? bookingsData : bookingsData?.data || bookingsData?.bookings || []);
      setPayments(Array.isArray(paymentsData) ? paymentsData : paymentsData?.data || []);
      setNotifications(Array.isArray(notifData) ? notifData : notifData?.data || []);
    } catch (error) {
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (actionType, booking) => {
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
      loadDashboardData();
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
      const initResponse = await paymentService.createPayment(selectedBooking._id, 'card');
      const paymentRecord = initResponse.data || initResponse;
      
      await paymentService.processPayment({
        paymentId: `pay_${paymentRecord._id}`,
        orderId: paymentRecord.razorpayOrderId,
        signature: 'mock_signature'
      });

      toast.success('Payment completed successfully!');
      setIsPayModalOpen(false);
      loadDashboardData();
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
      loadDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    } finally {
      setActionLoading(false);
    }
  };

  const mergedBookings = useDummyData(bookings, 'bookings');
  const mergedPayments = useDummyData(payments, 'payments');

  // Metric calculators
  const activeBookingsCount = mergedBookings.filter(b => ['pending', 'accepted'].includes(b.status)).length;
  const totalSpent = mergedPayments.filter(p => p.status === 'completed').reduce((sum, p) => sum + (p.amount || 0), 0);

  // Retrieve 3 most recent bookings
  const recentBookings = mergedBookings.slice(0, 3);

  if (loading) return <DashboardLayout><Loader fullScreen /></DashboardLayout>;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 text-white">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-800 p-6 rounded-2xl border border-gray-700/60 shadow-lg">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, {user?.name || 'Guest'}! 👋</h1>
            <p className="text-gray-400 text-sm mt-1">Here is a quick breakdown of your service requests and payments.</p>
          </div>
          <Link
            to="/services"
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2.5 rounded-lg text-white font-semibold transition text-sm shadow-md shadow-blue-500/20"
          >
            Find a Service
          </Link>
        </div>

        {/* Analytics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center gap-4 shadow-lg hover:border-gray-600 transition">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
              <FaCalendarAlt size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Bookings</p>
              <p className="text-2xl font-bold mt-1">{bookings.length}</p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center gap-4 shadow-lg hover:border-gray-600 transition">
            <div className="p-3 bg-yellow-500/10 rounded-lg text-yellow-400">
              <FaClock size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Active Appointments</p>
              <p className="text-2xl font-bold mt-1">{activeBookingsCount}</p>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl flex items-center gap-4 shadow-lg hover:border-gray-600 transition">
            <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
              <FaWallet size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Total Spent</p>
              <p className="text-2xl font-bold mt-1">₹{totalSpent.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-bold mb-4">Service Categories</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SERVICE_CATEGORIES.slice(0, 8).map((cat) => (
              <button
                key={cat}
                onClick={() => navigate(`/services?category=${encodeURIComponent(cat)}`)}
                className="bg-gray-900 border border-gray-700 hover:border-blue-500 p-4 rounded-xl flex flex-col items-center justify-center text-center gap-2 transition"
              >
                <FaToolbox className="text-blue-400 text-xl" />
                <span className="text-xs font-semibold">{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Pending Payment Banner */}
        {mergedBookings.filter((b) => b.status === 'accepted' && b.paymentStatus === 'pending').length > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <FaInfoCircle className="text-yellow-500 text-2xl flex-shrink-0" />
              <div>
                <h4 className="font-bold">Pending Payment Required</h4>
                <p className="text-gray-300 text-xs mt-0.5">Some of your accepted booking requests require checkout confirmation.</p>
              </div>
            </div>
            <Link
              to="/bookings"
              className="bg-yellow-600 hover:bg-yellow-700 px-5 py-2 rounded-lg text-white font-semibold transition text-xs flex items-center gap-2 shadow-md shadow-yellow-900/20"
            >
              Pay Now <FaArrowRight />
            </Link>
          </div>
        )}

        {/* Recent Bookings & Notifications section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Appointments */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center bg-gray-800 border border-gray-700/50 p-4 rounded-xl">
              <h3 className="text-lg font-bold">Recent Appointments</h3>
              <Link to="/bookings" className="text-blue-400 hover:text-blue-300 text-sm font-semibold flex items-center gap-1.5 transition">
                View All <FaArrowRight className="text-xs" />
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700 shadow-lg">
                <p className="text-gray-400 text-sm">No recent service appointments found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <BookingCard 
                    key={booking._id} 
                    booking={booking} 
                    role="user" 
                    onAction={handleAction} 
                  />
                ))}
              </div>
            )}
          </div>

          {/* Notifications Panel */}
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg h-fit">
            <h3 className="text-lg font-bold mb-4">Notifications</h3>
            {notifications.length === 0 ? (
              <p className="text-gray-400 text-sm">No new notification alerts.</p>
            ) : (
              <div className="space-y-3">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n._id} className="p-3 bg-gray-900 rounded-lg border border-gray-700/50 text-xs space-y-1">
                    <p className="font-bold text-gray-200">{n.title}</p>
                    <p className="text-gray-400 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Cancel Booking Modal */}
      <AnimatePresence>
        {isCancelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative text-white"
            >
              <button 
                onClick={() => setIsCancelModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <h2 className="text-xl font-bold mb-2">Cancel Service Booking</h2>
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
              className="bg-gray-800 border border-gray-700 rounded-xl max-w-md w-full p-6 relative text-white"
            >
              <button 
                onClick={() => setIsReviewModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
              >
                <FaTimes size={20} />
              </button>

              <h2 className="text-xl font-bold mb-2">Write a Service Review</h2>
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
