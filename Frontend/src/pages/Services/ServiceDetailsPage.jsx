import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MainLayout } from '../../layouts/MainLayout';
import { Loader } from '../../components/loaders/Loader';
import { serviceService } from '../../services/service.service';
import { reviewService } from '../../services/review.service';
import { bookingService } from '../../services/booking.service';
import { paymentService } from '../../services/payment.service';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { FaStar, FaUser, FaTools, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaCommentAlt, FaReply } from 'react-icons/fa';
import { dummyServices } from '../../utils/dummyData';

const DUMMY_SERVICES_FALLBACK = [
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a1',
    title: 'Home Cleaning Service',
    category: 'Cleaning',
    description: 'Professional home cleaning with eco-friendly products',
    price: 499,
    rating: 4.8,
    reviews: 45,
    provider: { name: 'John Services', _id: '6674a0b1c9d7e2f5a3b4c5a2' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a3',
    title: 'Plumbing Repair',
    category: 'Plumbing',
    description: 'Expert plumbing services for all kinds of issues',
    price: 799,
    rating: 4.6,
    reviews: 38,
    provider: { name: 'Mike Plumbing', _id: '6674a0b1c9d7e2f5a3b4c5a4' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a5',
    title: 'Electrical Installation',
    category: 'Electrical',
    description: 'Professional electrical services and installations',
    price: 1299,
    rating: 4.9,
    reviews: 52,
    provider: { name: 'Alex Electrical', _id: '6674a0b1c9d7e2f5a3b4c5a6' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a7',
    title: 'Carpentry Work',
    category: 'Carpentry',
    description: 'Custom carpentry and furniture repair services',
    price: 1599,
    rating: 4.7,
    reviews: 31,
    provider: { name: 'David Carpentry', _id: '6674a0b1c9d7e2f5a3b4c5a8' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5a9',
    title: 'Painting Service',
    category: 'Painting',
    description: 'Interior and exterior painting with premium paints',
    price: 899,
    rating: 4.5,
    reviews: 28,
    provider: { name: 'Sarah Painting', _id: '6674a0b1c9d7e2f5a3b4c5ab' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5ac',
    title: 'AC Repair & Maintenance',
    category: 'AC Repair',
    description: 'Fast and reliable AC repair and maintenance',
    price: 599,
    rating: 4.8,
    reviews: 42,
    provider: { name: 'Cool Air Services', _id: '6674a0b1c9d7e2f5a3b4c5ad' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5ae',
    title: 'Appliance Repair',
    category: 'Appliance Repair',
    description: 'Expert repair for all household appliances',
    price: 699,
    rating: 4.4,
    reviews: 35,
    provider: { name: 'Tech Repair Hub', _id: '6674a0b1c9d7e2f5a3b4c5af' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b0',
    title: 'Home Maintenance Package',
    category: 'Home Maintenance',
    description: 'Complete home maintenance and inspection service',
    price: 1199,
    rating: 4.6,
    reviews: 40,
    provider: { name: 'Home Care Pro', _id: '6674a0b1c9d7e2f5a3b4c5b1' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b2',
    title: 'Beauty & Massage',
    category: 'Beauty & Wellness',
    description: 'Professional beauty and relaxation services',
    price: 799,
    rating: 4.9,
    reviews: 68,
    provider: { name: 'Wellness Spa', _id: '6674a0b1c9d7e2f5a3b4c5b3' },
  },
  {
    _id: '6674a0b1c9d7e2f5a3b4c5b4',
    title: 'General Cleaning',
    category: 'Cleaning',
    description: 'Deep cleaning and sanitization services',
    price: 399,
    rating: 4.7,
    reviews: 55,
    provider: { name: 'Clean Masters', _id: '6674a0b1c9d7e2f5a3b4c5b5' },
  },
];

// Booking Form Schema
const bookingSchema = z.object({
  bookingDate: z.string().min(1, 'Date is required').refine((val) => {
    const selectedDate = new Date(val);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  }, { message: 'Booking date cannot be in the past' }),
  timeSlot: z.string().min(1, 'Time slot is required'),
  notes: z.string().optional(),
  street: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().regex(/^\d{4,10}$/, 'Pincode must be 4-10 digits'),
});

export const ServiceDetailsPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  
  // Review Reply State
  const [replyingToReviewId, setReplyingToReviewId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  // Review Form (RHF)
  const reviewSchema = z.object({
    rating: z.string(),
    comment: z.string().min(3, 'Review comment must be at least 3 characters'),
  });
  const { register: registerReview, handleSubmit: handleReviewSubmit, reset: resetReview, formState: { errors: reviewErrors } } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: '5', comment: '' }
  });

  // Booking Form (RHF)
  const { register: registerBooking, handleSubmit: handleBookingSubmit, formState: { errors: bookingErrors }, reset: resetBooking } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      bookingDate: '',
      timeSlot: '',
      notes: '',
      street: '',
      city: '',
      state: '',
      pincode: '',
    }
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [serviceData, reviewsData] = await Promise.all([
        serviceService.getServiceById(id),
        reviewService.getReviews(id),
      ]);
      setService(serviceData.data || serviceData);
      setReviews(reviewsData.data || reviewsData || []);

      if (isAuthenticated) {
        const bookingsData = await bookingService.getMyBookings();
        setBookings(bookingsData.data || bookingsData || []);
      }
    } catch (error) {
      const combinedDummies = [...DUMMY_SERVICES_FALLBACK, ...dummyServices];
      const matched = combinedDummies.find(s => s._id === id);
      if (matched) {
        setService(matched);
        setReviews([]);
      } else {
        toast.error('Failed to load service details');
      }
    } finally {
      setLoading(false);
    }
  }, [id, isAuthenticated]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onBookingSubmit = async (data) => {
    setBookingLoading(true);
    try {
      const payload = {
        serviceId: id,
        bookingDate: data.bookingDate,
        timeSlot: data.timeSlot,
        notes: data.notes,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
        }
      };

      const response = await bookingService.createBooking(payload);
      toast.success('Booking created successfully!');
      setIsBookModalOpen(false);
      resetBooking();
      
      // Navigate to bookings dashboard page
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBookingLoading(false);
    }
  };

  const onReviewSubmit = async (data) => {
    try {
      await reviewService.addReview({
        serviceId: id,
        bookingId: completedBooking?._id,
        rating: Number(data.rating),
        comment: data.comment,
      });
      toast.success('Review submitted successfully!');
      resetReview();
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const handleReplySubmit = async (reviewId) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    try {
      await reviewService.replyToReview(reviewId, replyText);
      toast.success('Reply posted successfully!');
      setReplyText('');
      setReplyingToReviewId(null);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit reply');
    } finally {
      setSubmittingReply(false);
    }
  };

  if (loading) return <MainLayout><Loader fullScreen /></MainLayout>;
  if (!service) return <MainLayout><div className="text-center py-12 text-gray-400">Service not found</div></MainLayout>;

  const providerId = typeof service.provider === 'string' ? service.provider : service.provider?._id;
  const isOwnService = providerId && providerId === user?.id;
  
  // Find completed booking for this service to enable reviews
  const completedBooking = bookings.find(
    (b) => (b.service?._id === service._id || b.service === service._id) && b.status === 'completed'
  );
  
  const hasReviewed = reviews.some((r) => r.user?._id === user?.id || r.user === user?.id);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <Link to="/services" className="text-sm font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-6">
          &larr; Back to Services
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gray-800 border border-gray-700 rounded-xl p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-blue-600/20 text-blue-400 border border-blue-600/30 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  {service.category}
                </span>
                {service.subcategory && (
                  <span className="bg-gray-700 text-gray-300 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                    {service.subcategory}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">{service.title}</h1>
              <p className="text-gray-300 text-lg leading-relaxed mb-6">{service.description}</p>

              <div className="grid sm:grid-cols-2 gap-4 border-t border-gray-700 pt-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <FaUser className="text-blue-500" />
                  <span>Provider: <strong className="text-white">{service.provider?.name}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <FaStar className="text-yellow-500" />
                  <span>Rating: <strong className="text-white">{service.rating || 0} / 5</strong> ({service.totalReviews || reviews.length} reviews)</span>
                </div>
              </div>
            </motion.div>

            {/* Reviews Section */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-gray-800 border border-gray-700 rounded-xl p-8 space-y-6">
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <FaCommentAlt className="text-blue-500" /> Reviews
              </h3>

              {/* Add Review form */}
              {isAuthenticated && completedBooking && !hasReviewed && (
                <form onSubmit={handleReviewSubmit(onReviewSubmit)} className="bg-gray-900 border border-gray-700 rounded-lg p-6 space-y-4">
                  <h4 className="text-white font-bold text-lg">Leave a Review</h4>
                  
                  <div className="grid sm:grid-cols-[160px,1fr] gap-4">
                    <Select
                      label="Rating"
                      options={[
                        { label: '5 Stars', value: '5' },
                        { label: '4 Stars', value: '4' },
                        { label: '3 Stars', value: '3' },
                        { label: '2 Stars', value: '2' },
                        { label: '1 Star', value: '1' },
                      ]}
                      {...registerReview('rating')}
                    />
                    <Input
                      label="Your Comment"
                      placeholder="Excellent service, highly professional..."
                      {...registerReview('comment')}
                      error={reviewErrors.comment?.message}
                    />
                  </div>
                  
                  <Button type="submit" variant="primary">Submit Review</Button>
                </form>
              )}

              {reviews.length === 0 ? (
                <p className="text-gray-400">No reviews posted yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review._id} className="bg-gray-950/40 border border-gray-700/50 rounded-xl p-5 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-white flex items-center gap-2">
                          <FaUser className="text-gray-400 text-xs" /> {review.user?.name || 'Anonymous User'}
                        </span>
                        <span className="flex items-center gap-1 text-yellow-500 font-bold text-sm bg-yellow-500/10 px-2 py-0.5 rounded-lg">
                          <FaStar /> {review.rating}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed">{review.comment}</p>

                      {/* Reply view */}
                      {review.providerReply?.text && (
                        <div className="ml-6 mt-3 bg-gray-900 border border-slate-700 rounded-lg p-4 space-y-1">
                          <p className="text-xs font-semibold text-indigo-400 flex items-center gap-1">
                            <FaReply /> Provider Reply
                          </p>
                          <p className="text-gray-300 text-xs leading-relaxed">{review.providerReply.text}</p>
                        </div>
                      )}

                      {/* Admin/Provider Actions: Reply to review */}
                      {user?.role === 'provider' && isOwnService && !review.providerReply?.text && (
                        <div className="pt-2">
                          {replyingToReviewId === review._id ? (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Write a reply..."
                                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                              />
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleReplySubmit(review._id)}
                                disabled={submittingReply}
                              >
                                {submittingReply ? 'Sending...' : 'Reply'}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setReplyingToReviewId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setReplyingToReviewId(review._id)}
                              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                            >
                              <FaReply /> Reply to this review
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Pricing & Booking Card */}
          <div className="space-y-6">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-gray-800 border border-gray-700 rounded-xl p-8 text-center sticky top-24">
              <p className="text-sm font-semibold text-gray-400 mb-2">Service Pricing</p>
              <p className="text-4xl font-extrabold text-white mb-6">₹{service.price}</p>

              <Button
                variant="primary"
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 py-3 shadow-lg shadow-blue-500/20"
                onClick={() => {
                  if (!isAuthenticated) {
                    toast.error('Please login to book a service');
                    navigate('/login');
                    return;
                  }
                  setIsBookModalOpen(true);
                }}
                disabled={isOwnService}
              >
                {isOwnService ? 'Your Listed Service' : 'Book Appointment'}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      <AnimatePresence>
        {isBookModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <FaCalendarAlt className="text-blue-500" /> Book Service Appointment
                </h3>
                <button
                  onClick={() => setIsBookModalOpen(false)}
                  className="text-gray-400 hover:text-white text-2xl font-bold focus:outline-none"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleBookingSubmit(onBookingSubmit)} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Booking Date"
                    type="date"
                    {...registerBooking('bookingDate')}
                    error={bookingErrors.bookingDate?.message}
                  />
                  <Select
                    label="Time Slot"
                    options={[
                      { label: 'Select a time slot', value: '' },
                      { label: '09:00 - 11:00 AM', value: '09:00-11:00' },
                      { label: '11:00 AM - 01:00 PM', value: '11:00-13:00' },
                      { label: '01:00 - 03:00 PM', value: '13:00-15:00' },
                      { label: '03:00 - 05:00 PM', value: '15:00-17:00' },
                      { label: '05:00 - 07:00 PM', value: '17:00-19:00' },
                    ]}
                    {...registerBooking('timeSlot')}
                    error={bookingErrors.timeSlot?.message}
                  />
                </div>

                <Input
                  label="Address Street"
                  placeholder="456 Park Ave, Apt 3B"
                  {...registerBooking('street')}
                  error={bookingErrors.street?.message}
                />

                <div className="grid sm:grid-cols-3 gap-4">
                  <Input
                    label="City"
                    placeholder="Bangalore"
                    {...registerBooking('city')}
                    error={bookingErrors.city?.message}
                  />
                  <Input
                    label="State"
                    placeholder="Karnataka"
                    {...registerBooking('state')}
                    error={bookingErrors.state?.message}
                  />
                  <Input
                    label="Pincode"
                    placeholder="560001"
                    maxLength={6}
                    {...registerBooking('pincode')}
                    error={bookingErrors.pincode?.message}
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-sm font-semibold text-gray-300 mb-1">Additional Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Please specify any specific instructions (e.g. bring ladder)..."
                    className="bg-gray-900 border border-gray-600 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm outline-none"
                    {...registerBooking('notes')}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={bookingLoading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600"
                  >
                    {bookingLoading ? 'Creating Booking...' : 'Confirm Booking'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsBookModalOpen(false)}
                    className="border-gray-600 hover:bg-gray-700"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </MainLayout>
  );
};
